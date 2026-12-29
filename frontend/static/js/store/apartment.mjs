import { ApiUrls, apartmentPagePath } from "../api/base-urls.mjs";
import { ApartmentEvents, SearchEvents, ModelErrorType, NavigationEvents } from "../core/events.mjs";
import { denormalize, normalizeImages, normalizeMedia } from "./common.mjs";


function normalizeApartmentImage(data) {
    return {
        id: data.id,
        apartmentId: data.apartment_id,
        category: data.category,
        order: data.order ?? 0,
        imageId: data.image ? data.image.id : '',
        url: data.image ? `${ApiUrls.media}/${data.image.id}` : ''
    };
}


function normalizeFloor(data) {
    return {
        id: data.id,
        apartmentId: data.apartment_id,
        floor: data.floor,
        number: data.number,
        cost: data.cost
    };
}


function normalizeApartment(data) {
    let result = {
        id: data.id,
        projectId: data.project_id,
        projectSlug: data.project_slug,
        square: data.square,
        isDraft: data.is_draft,
        type: data.type,
        totalFloors: data.total_floors,
        slug: data.slug,
        url: data.project_slug ? apartmentPagePath(data.project_slug, data.slug) : null,
        pdfId: data.pdf ? data.pdf.id : '',
        pdfUrl: data.pdf ? `${ApiUrls.media}/${data.pdf.id}` : '',
        images: [],
        floors: []
    };

    if (data.images)
        result.images = data.images.map(normalizeApartmentImage).sort((a, b) => a.order - b.order);

    if (data.items)
        result.floors = data.items.map(normalizeFloor);

    return result;
}


function normalizeApartmentFilters(data) {
    return {
        projects: data.projects ?? [],
        types: data.types ?? [],
        costMin: data.cost_min ?? null,
        costMax: data.cost_max ?? null,
        squareMin: data.square_min ?? null,
        squareMax: data.square_max ?? null,
        releaseDates: data.release_dates ?? [],
        saleStatuses: data.sale_statuses ?? [],
    };
}


function denormalizeApartmentFilters(filters = {}) {
    const result = {};

    if (filters.types?.length)
        result.types = filters.types;

    if (filters.costMin !== undefined && filters.costMin !== null)
        result.cost_min = filters.costMin;

    if (filters.costMax !== undefined && filters.costMax !== null)
        result.cost_max = filters.costMax;

    if (filters.squareMin !== undefined && filters.squareMin !== null)
        result.square_min = filters.squareMin;

    if (filters.squareMax !== undefined && filters.squareMax !== null)
        result.square_max = filters.squareMax;

    if (filters.releaseDates?.length)
        result.release_dates = filters.releaseDates;

    if (filters.saleStatuses?.length)
        result.sale_statuses = filters.saleStatuses;

    return result;
}


function denormalizeApartmentImage(data) {
    const bindings = {id: 'id',  apartmentId: 'apartment_id', category: 'category', order: 'order', imageId: 'image_id'};
    return denormalize(data, bindings);
}


function denormalizeFloor(data) {
    const bindings = {id: 'id', apartmentId: 'apartment_id', floor: 'floor', number: 'number', cost: 'cost'};
    return denormalize(data, bindings);
}


function denormalizeApartment(data) {
    const bindings = {id: 'id', projectId: 'project_id', square: 'square', isDraft: 'is_draft', type: 'type', totalFloors: 'total_floors', slug: 'slug', pdfId: 'pdf_id'};
    return denormalize(data, bindings);
}


export class ApartmentStore {
    constructor({api, searchApi = null, bus, mediaApi = null}) {
        this.api = api;
        this.searchApi = searchApi;
        this.bus = bus;
        this.mediaApi = mediaApi;
        this.mediaRequestId = 0;
        this.apartments = new Map();
        this.requestId = 0;
        this.searchRequestId = 0;
    }

    async load({includeDrafts = false} = {}) {
        const requestId = ++this.requestId;
        try {
            const data = includeDrafts
                ? await this.api.requestAllApartments()
                : await this.api.queryApartments({is_draft: false});

            if (requestId !== this.requestId) return;

            const apartments = data.map(normalizeApartment);
            const projectIds = new Set([...this.apartments.keys(), ...apartments.map(el => el.projectId)]);
            for (const projectId of projectIds) {
                const projectApartments = apartments.filter(el => el.projectId === projectId);
                this.apartments.set(projectId, projectApartments);
                this.bus.emit(ApartmentEvents.Update, projectId, projectApartments);
            }
        } catch(err) {
            if (requestId !== this.requestId) return;

            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Load, err.toString());
            console.log(err);
        }
    }

    async loadBySlug({projectId, slug}) {
        const requestId = ++this.requestId;
        try {
            const data = await this.api.queryApartments({project_id: projectId, slug: slug, is_draft: false});
            if (requestId !== this.requestId) return null;

            if (data.length === 0) {
                this.bus.emit(NavigationEvents.NotFound, `Apartment not found for slug ${slug}`);
                return null;
            }

            const apartment = normalizeApartment(data[0]);

            const projectApartments = [...(this.apartments.get(apartment.projectId) ?? [])];
            const index = projectApartments.findIndex(el => el.id === apartment.id);
            if (index === -1)
                projectApartments.push(apartment);
            else
                projectApartments[index] = apartment;

            this.apartments.set(apartment.projectId, projectApartments);
            this.bus.emit(ApartmentEvents.Update, apartment.projectId, projectApartments);
            return apartment;
        } catch(err) {
            if (requestId !== this.requestId) return null;

            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Load, err.toString());
            console.log(err);
            return null;
        }
    }

    async loadMedia() {
        const requestId = ++this.mediaRequestId;
        try {
            const files = await this.mediaApi.requestAllFilesDescriptors();
            if (requestId === this.mediaRequestId) {
                this.bus.emit(ApartmentEvents.Media, normalizeMedia(files));
                this.bus.emit(ApartmentEvents.Images, normalizeImages(files));
            }
        } catch (error) {
            if (requestId === this.mediaRequestId)
                this.bus.emit(ApartmentEvents.Error, 'media', error.toString());
        }
    }

    async loadFilters(projectId) {
        if (!this.searchApi) {
            this.bus.emit(SearchEvents.Error, ModelErrorType.Load, 'Search API is not configured');
            return;
        }

        if (!projectId) {
            this.bus.emit(SearchEvents.Error, ModelErrorType.Load, 'Project id is required for apartment filters');
            return;
        }

        try {
            const data = await this.searchApi.requestFilters([projectId]);
            const filters = normalizeApartmentFilters(data);
            this.bus.emit(SearchEvents.Filters, projectId, filters);
        } catch (err) {
            this.bus.emit(SearchEvents.Error, ModelErrorType.Load, err.toString());
            console.log(err);
        }
    }

    async search(projectId, filters = {}) {
        if (!this.searchApi) {
            this.bus.emit(SearchEvents.Error, ModelErrorType.Load, 'Search API is not configured');
            return;
        }

        if (!projectId) {
            this.bus.emit(SearchEvents.Error, ModelErrorType.Load, 'Project id is required for apartment search');
            return;
        }

        const requestId = ++this.searchRequestId;
        this.bus.emit(SearchEvents.Loading, true);

        try {
            const apartments = await this.requestApartments(projectId, filters);
            if (requestId !== this.searchRequestId) return;

            this.bus.emit(SearchEvents.Result, projectId, apartments);
        } catch (err) {
            if (requestId !== this.searchRequestId) return;

            this.bus.emit(SearchEvents.Error, ModelErrorType.Load, err.toString());
            console.log(err);
        } finally {
            if (requestId === this.searchRequestId)
                this.bus.emit(SearchEvents.Loading, false);
        }
    }

    async requestApartments(projectId, filters) {
        const payload = {
            ...denormalizeApartmentFilters(filters),
            projects: [projectId],
        };
        const data = await this.searchApi.searchApartments(payload);
        return (data.apartments ?? []).map(normalizeApartment);
    }

    async createApartment(data) {
        ++this.requestId;
        try {
            const reply = normalizeApartment(await this.api.createApartment(denormalizeApartment(data)));
            ++this.requestId;
            const projectApartments = [reply, ...(this.apartments.get(reply.projectId) ?? [])];
            this.apartments.set(reply.projectId, projectApartments);
            this.bus.emit(ApartmentEvents.Update, reply.projectId, projectApartments);
            return reply;
        } catch(err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Create, err.toString());
            console.log(err);
            return null;
        }
    }

    async updateApartment(data) {
        ++this.requestId;
        try {
            const reply = normalizeApartment(await this.api.updateApartment(denormalizeApartment(data)));
            ++this.requestId;
            const projectApartments = [...(this.apartments.get(reply.projectId) ?? [])];
            const index = projectApartments.findIndex(el => reply.id === el.id);
            if (index === -1)
                projectApartments.push(reply);
            else
                projectApartments[index] = reply;

            this.apartments.set(reply.projectId, projectApartments);
            this.bus.emit(ApartmentEvents.Update, reply.projectId, projectApartments);
            return reply;
        } catch(err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Update, err.toString());
            console.log(err);
            return null;
        }
    }

    async removeApartment(id) {
        ++this.requestId;
        try {
            await this.api.removeApartment(id);
            ++this.requestId;
            for(const [projectId, apartments] of this.apartments.entries()) {
                const index = apartments.findIndex(el => el.id === id);
                if (index !== -1) {
                    const newApartments = [...apartments.slice(0, index), ...apartments.slice(index + 1)];
                    this.apartments.set(projectId, newApartments);
                    this.bus.emit(ApartmentEvents.Update, projectId, newApartments);
                    break;
                }
            }
        } catch (err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Remove, err.toString());
            console.log(err);
        }
    }

    async createImage(data) {
        ++this.requestId;
        try {
            const reply = normalizeApartmentImage(await this.api.createImage(denormalizeApartmentImage(data)));
            ++this.requestId;
            let apartment = this.findApartment(reply.apartmentId);
            apartment.images = [...apartment.images, reply].sort((a, b) => a.order - b.order);
            this.bus.emit(ApartmentEvents.Update, apartment.projectId, this.apartments.get(apartment.projectId));
            return reply;
        } catch(err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Create, err.toString());
            console.log(err);
            return null;
        }
    }

    async updateImage(data) {
        ++this.requestId;
        try {
            const reply = normalizeApartmentImage(await this.api.updateImage(denormalizeApartmentImage(data)));
            ++this.requestId;
            const apartment = this.findApartment(reply.apartmentId);
            const index = apartment.images.findIndex(el => el.id === reply.id);
            apartment.images[index] = reply;
            apartment.images.sort((a, b) => a.order - b.order);
            this.bus.emit(ApartmentEvents.Update, apartment.projectId, this.apartments.get(apartment.projectId));
            return reply;
        } catch(err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Update, err.toString());
            console.log(err);
            return null;
        }
    }
    
    async removeImage(apartmentId, imageId) {
        ++this.requestId;
        try {
            await this.api.removeImage(imageId);
            ++this.requestId;
            const apartment = this.findApartment(apartmentId);
            apartment.images = apartment.images.filter(el => el.id !== imageId);
            this.bus.emit(ApartmentEvents.Update, apartment.projectId, this.apartments.get(apartment.projectId));
        } catch (err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Remove, err.toString());
            console.log(err);
        }
    }

    async createFloor(data) {
        ++this.requestId;
        try {
            const reply = normalizeFloor(await this.api.createFloor(denormalizeFloor(data)));
            ++this.requestId;
            const apartment = this.findApartment(reply.apartmentId);
            apartment.floors = [...apartment.floors, reply];
            this.bus.emit(ApartmentEvents.Update, apartment.projectId, this.apartments.get(apartment.projectId));
            return reply;
        } catch(err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Create, err.toString());
            console.log(err);
            return null;
        }
    }

    async updateFloor(data) {
        ++this.requestId;
        try {
            const reply = normalizeFloor(await this.api.updateFloor(denormalizeFloor(data)));
            ++this.requestId;
            const apartment = this.findApartment(reply.apartmentId);
            const index = apartment.floors.findIndex(el => el.id === reply.id);
            apartment.floors[index] = reply;
            this.bus.emit(ApartmentEvents.Update, apartment.projectId, this.apartments.get(apartment.projectId));
            return reply;
        } catch(err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Update, err.toString());
            console.log(err);
            return null;
        }
    }
    
    async removeFloor(apartmentId, floorId) {
        ++this.requestId;
        try {
            await this.api.removeFloor(floorId);
            ++this.requestId;
            const apartment = this.findApartment(apartmentId);
            apartment.floors = apartment.floors.filter(el => el.id !== floorId);
            this.bus.emit(ApartmentEvents.Update, apartment.projectId, this.apartments.get(apartment.projectId));
        } catch (err) {
            this.bus.emit(ApartmentEvents.Error, ModelErrorType.Remove, err.toString());
            console.log(err);
        }
    }

    findApartment(id) {
        for(const apartments of this.apartments.values()) {
            const apartment = apartments.find(el => el.id === id);
            if (apartment) {
                return apartment;
            }
        }

        return null;
    }
}
