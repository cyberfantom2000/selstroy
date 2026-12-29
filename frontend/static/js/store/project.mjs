import { ApiUrls, projectPagePath } from "../api/base-urls.mjs";
import { ProjectEvents, ModelErrorType, NavigationEvents } from "../core/events.mjs";
import { normalizeFile, normalizeMedia, normalizeImages, denormalize } from "./common.mjs";


function normalizeProjectDetail(data) {
    let result = {
        id: data.id,
        projectId: data.project_id,
        title: data.title,
        text: data.text
    };

    if (data.images)
        result.images = data.images.map(normalizeFile);

    return result;
}


function normalizeProject(data) {
    let result = {
        id: data.id,
        title: data.title,
        tags: data.tags,
        squareMax: data.square_max,
        squareMin: data.square_min,
        isDraft: data.is_draft,
        releaseDate: data.release_date,
        saleStatus: data.sale_status,
        slug: data.slug,
        position: data.position,
        url: projectPagePath(data.slug),
        liveMapUrl: data.live_map ? `${ApiUrls.media}/${data.live_map.id}` : '',
        floorPlanUrl: data.floor_plan ? `${ApiUrls.media}/${data.floor_plan.id}` : '',
        details: [],
    };

    if (data.description)
        result.description = normalizeProjectDetail(data.description);

    if (data.preview_image)
        result.previewImage = normalizeFile(data.preview_image);

    if (data.catalog_preview_image)
        result.catalogPreviewImage = normalizeFile(data.catalog_preview_image);

    if (data.master_plan)
        result.masterPlaneImage = normalizeFile(data.master_plan);

    if (data.floor_plan)
        result.floorPlan = normalizeFile(data.floor_plan);

    if (data.live_map)
        result.liveMap = normalizeFile(data.live_map);

    if (data.details)
        result.details = data.details.map(normalizeProjectDetail);
    
    return result;
}


function denormalizeProjectDetail(data) {
    const bindings = {id: 'id', projectId: 'project_id', title: 'title', text: 'text'};
    let result = denormalize(data, bindings);

    if (data.images)
        result.images_ids = data.images.map(el => el.id);

    return result;
}


function denormalizeProject(data) {
    const bindings = {id: 'id', title: 'title', squareMax: 'square_max', squareMin: 'square_min', tags: 'tags',
                      isDraft: 'is_draft', releaseDate: 'release_date', saleStatus: 'sale_status', slug: 'slug',
                      position: 'position'};
    let result = denormalize(data, bindings);

    if (data.previewImage !== undefined)
        result.preview_image_id = data.previewImage ? data.previewImage.id : null;

    if (data.catalogPreviewImage !== undefined)
        result.catalog_preview_image_id = data.catalogPreviewImage ? data.catalogPreviewImage.id : null;

    if (data.masterPlaneImage !== undefined)
        result.master_plan_id = data.masterPlaneImage ? data.masterPlaneImage.id : null;

    if (data.floorPlan !== undefined)
        result.floor_plan_id = data.floorPlan ? data.floorPlan.id : null;

    if (data.liveMap !== undefined)
        result.live_map_id = data.liveMap ? data.liveMap.id : null;

    return result;
}


export class ProjectStore {
    constructor({api, bus, mediaApi = null}) {
        this.api = api;
        this.bus = bus;
        this.mediaApi = mediaApi;
        this.mediaRequestId = 0;
        this.projects = [];
        this.requestId = 0;
    }

    async load({includeDrafts = false, orderBy} = {}) {
        const requestId = ++this.requestId;
        try {
            const data = includeDrafts
                ? await this.api.requestAllProjects([], orderBy)
                : await this.api.queryProject({is_draft: false}, [], orderBy);
            if (requestId !== this.requestId) return;

            this.projects = data.map(normalizeProject);
            this.bus.emit(ProjectEvents.Update, this.projects);
        } catch(err) {
            if (requestId !== this.requestId) return;
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Load, err.toString());
            console.log(err);
        }
    }

    async loadMedia() {
        const requestId = ++this.mediaRequestId;
        try {
            const files = await this.mediaApi.requestAllFilesDescriptors();
            if (requestId === this.mediaRequestId) {
                this.bus.emit(ProjectEvents.Media, normalizeMedia(files));
                this.bus.emit(ProjectEvents.Images, normalizeImages(files));
            }
        } catch (error) {
            if (requestId === this.mediaRequestId)
                this.bus.emit(ProjectEvents.Error, 'media', error.toString());
        }
    }

    async loadBySlug(slug) {
        const requestId = ++this.requestId;
        try {
            const data = await this.api.queryProject({slug: slug, is_draft: false});
            if (requestId !== this.requestId) return null;

            if (data.length === 0) {
                this.bus.emit(NavigationEvents.NotFound, `Project not found for slug ${slug}`);
                return null;
            }

            const projectData = normalizeProject(data[0]);

            const index = this.projects.findIndex(el => projectData.id === el.id);
            if (index === -1)
                this.projects = [...this.projects, projectData];
            else
                this.projects[index] = projectData;

            this.bus.emit(ProjectEvents.Update, this.projects);
            return projectData;
        } catch(err) {
            if (requestId !== this.requestId) return null;
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Load, err.toString());
            console.log(err);
            return null;
        }
    }

    async loadById(id) {
        const requestId = ++this.requestId;
        try {
            const data = await this.api.queryProject({id: id, is_draft: false});
            if (requestId !== this.requestId) return null;

            if (data.length === 0) {
                this.bus.emit(ProjectEvents.Error, ModelErrorType.Load, `Project not found for id ${id}`);
                return null;
            }

            const projectData = normalizeProject(data[0]);

            const index = this.projects.findIndex(el => projectData.id === el.id);
            if (index === -1)
                this.projects = [...this.projects, projectData];
            else
                this.projects[index] = projectData;

            this.bus.emit(ProjectEvents.Update, this.projects);
            return projectData;
        } catch(err) {
            if (requestId !== this.requestId) return null;
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Load, err.toString());
            console.log(err);
            return null;
        }
    }

    async createProject(data) {
        ++this.requestId;
        try {
            const reply = normalizeProject(await this.api.createProject(denormalizeProject(data)));
            ++this.requestId;
            this.projects = [reply, ...this.projects];
            this.bus.emit(ProjectEvents.Update, this.projects);
            return reply;
        } catch(err) {
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Create, err.toString());
            console.log(err);
            return null;
        }
    }

    async updateProject(data) {
        ++this.requestId;
        try {
            const reply = normalizeProject(await this.api.updateProject(denormalizeProject(data)));
            ++this.requestId;
            const index = this.projects.findIndex(el => reply.id === el.id);
            if (index === -1)
                this.projects = [...this.projects, reply];
            else
                this.projects[index] = reply;

            this.bus.emit(ProjectEvents.Update, this.projects);
            return reply;
        } catch(err) {
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Update, err.toString());
            console.log(err);
            return null;
        }
    }

    async removeProject(id) {
        ++this.requestId;
        try {
            await this.api.removeProject(id);
            ++this.requestId;
            this.projects = this.projects.filter(el => el.id !== id);
            this.bus.emit(ProjectEvents.Update, this.projects);
        } catch (err) {
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Remove, err.toString());
            console.log(err);
        }
    }

    async createDetail(data) {
        ++this.requestId;
        try {
            const reply = normalizeProjectDetail(await this.api.createProjectDetail(denormalizeProjectDetail(data)));
            ++this.requestId;
            const project = this.projects.find(el => el.id === reply.projectId);
            project.details = [...project.details, reply];
            this.bus.emit(ProjectEvents.Update, this.projects);
            return reply;
        } catch (err) {
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Create, err.toString());
            console.log(err);
            return null;
        }
    }

    async updateDetail(data) {
        ++this.requestId;
        try {
            const reply = normalizeProjectDetail(await this.api.updateProjectDetail(denormalizeProjectDetail(data)));
            ++this.requestId;
            const project = this.projects.find(el => el.id === reply.projectId);
            const index = project.details.findIndex(el => el.id === reply.id);
            project.details[index] = reply;
            this.bus.emit(ProjectEvents.Update, this.projects);
            return reply;
        } catch (err) {
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Update, err.toString());
            console.log(err);
            return null;
        }
    }

    async removeDetail(id) {
        ++this.requestId;
        try {
            await this.api.removeProjectDetail(id);
            ++this.requestId;
            for(const project of this.projects) {
                const index = project.details.findIndex(el => el.id === id);
                if (index !== -1) {
                    project.details = [...project.details.slice(0, index), ...project.details.slice(index + 1)];
                    this.bus.emit(ProjectEvents.Update, this.projects);
                    break;
                }
            }
        } catch (err) {
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Remove, err.toString());
            console.log(err);
        }
    }

    async updateDescription(data) {
        ++this.requestId;
        try {
            const reply = normalizeProjectDetail(await this.api.updateProjectDetail(denormalizeProjectDetail(data)));
            ++this.requestId;
            const project = this.projects.find(el => el.id === reply.projectId);
            project.description = reply;
            this.bus.emit(ProjectEvents.Update, this.projects);
            return reply;
        } catch (err) {
            this.bus.emit(ProjectEvents.Error, ModelErrorType.Update, err.toString());
            console.log(err);
            return null;
        }
    }
}
