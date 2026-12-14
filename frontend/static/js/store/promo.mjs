import { ApiUrls } from "../api/base-urls.mjs";
import { PromoEvents, ModelErrorType } from "../core/events.mjs";
import { denormalize, normalizeImages } from "./common.mjs";


function normalizePromo(data) {
    return {
        id: data.id,
        text: data.text,
        isDraft: data.is_draft,
        imageUrl: data.image ? `${ApiUrls.media}/${data.image.id}` : '',
        imageId: data.image ? data.image.id : ''
    };
}


function denormalizePromo(data) {
    const bindings = {id: 'id', text: 'text', isDraft: 'is_draft', imageId: 'image_id'};
    return denormalize(data, bindings);
}


export class PromoStore {
    constructor({api, bus, mediaApi = null, includeDrafts = false}) {
        this.api = api;
        this.bus = bus;
        this.mediaApi = mediaApi;
        this.includeDrafts = includeDrafts;
        this.promos = [];
        this.requestId = 0;
        this.imagesRequestId = 0;
    }

    async load() {
        const requestId = ++this.requestId;
        try {
            const data = this.includeDrafts ? await this.api.requestAll() : await this.api.query({is_draft: false});
            if (requestId === this.requestId) {
                this.promos = data.map(normalizePromo);
                this.bus.emit(PromoEvents.Update, this.promos);
            }
        } catch(err) {
            if (requestId === this.requestId) {
                this.bus.emit(PromoEvents.Error, ModelErrorType.Load, err.toString());
                console.log(err);
            }
        }
    }

    async loadImages() {
        const requestId = ++this.imagesRequestId;
        try {
            const data = await this.mediaApi.requestAllFilesDescriptors();
            if (requestId === this.imagesRequestId)
                this.bus.emit(PromoEvents.Images, normalizeImages(data));
        } catch (error) {
            if (requestId === this.imagesRequestId)
                this.bus.emit(PromoEvents.Error, 'images', error.toString());
        }
    }

    async create(data) {
        try {
            const reply = normalizePromo(await this.api.create(denormalizePromo(data)));
            this.promos = [reply, ...this.promos];
            this.bus.emit(PromoEvents.Update, this.promos);
            return reply;
        } catch(err) {
            this.bus.emit(PromoEvents.Error, ModelErrorType.Create, err.toString());
            console.log(err);
        }
    }

    async update(data) {
        try {
            const reply = normalizePromo(await this.api.update(denormalizePromo(data)));
            const index = this.promos.findIndex(el => reply.id === el.id);
            if (index >= 0)
                this.promos[index] = reply;
            else
                this.promos.unshift(reply);
            this.bus.emit(PromoEvents.Update, this.promos);
            return reply;
        } catch(err) {
            this.bus.emit(PromoEvents.Error, ModelErrorType.Update, err.toString());
            console.log(err);
        }
    }

    async remove(id) {
        try {
            await this.api.remove(id);
            this.promos = this.promos.filter(el => el.id !== id);
            this.bus.emit(PromoEvents.Update, this.promos);
        } catch (err) {
            this.bus.emit(PromoEvents.Error, ModelErrorType.Remove, err.toString());
            console.log(err);
        }
    }
}
