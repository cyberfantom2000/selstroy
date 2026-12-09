import { GalleryEvents, ModelErrorType } from "../core/events.mjs";
import { normalizeFile, normalizeImages, denormalize } from "./common.mjs";


function normalizeGalleryItem(data) {
    return {id: data.id, image: data.image ? normalizeFile(data.image) : null};
}


function denormalizeGalleryItem(data) {
    const bindings = {id: 'id'};
    let result = denormalize(data, bindings);

    if (data.image)
        result.image_id = data.image.id;
    
    return result;
}


export class GalleryStore {
    constructor({api, bus, mediaApi = null}) {
        this.api = api;
        this.bus = bus;
        this.mediaApi = mediaApi;
        this.items = [];
        this.requestId = 0;
        this.imagesRequestId = 0;
    }

    async loadImages() {
        const requestId = ++this.imagesRequestId;
        try {
            const data = await this.mediaApi.requestAllFilesDescriptors();
            if (requestId === this.imagesRequestId)
                this.bus.emit(GalleryEvents.Images, normalizeImages(data));
        } catch (error) {
            if (requestId === this.imagesRequestId)
                this.bus.emit(GalleryEvents.Error, 'images', error.toString());
        }
    }

    async load() {
        const requestId = ++this.requestId;
        try {
            const data = await this.api.requestAllItems();
            if (requestId !== this.requestId) return;

            this.items = data.map(normalizeGalleryItem);
            this.bus.emit(GalleryEvents.Update, this.items);
        } catch(err) {
            if (requestId !== this.requestId) return;
            this.bus.emit(GalleryEvents.Error, ModelErrorType.Load, err.toString());
            console.log(err);
        }
    }

    async createItem(data) {
        try {
            const reply = normalizeGalleryItem(await this.api.createItem(denormalizeGalleryItem(data)));
            this.items = [reply, ...this.items];
            this.bus.emit(GalleryEvents.Update, this.items);
            return reply;
        } catch(err) {
            this.bus.emit(GalleryEvents.Error, ModelErrorType.Create, err.toString());
            console.log(err);
        }
    }

    async updateItem(data) {
        try {
            const reply = normalizeGalleryItem(await this.api.updateItem(denormalizeGalleryItem(data)));
            const index = this.items.findIndex(el => reply.id === el.id);
            if (index >= 0)
                this.items[index] = reply;
            else
                this.items.unshift(reply);
            this.bus.emit(GalleryEvents.Update, this.items);
            return reply;
        } catch(err) {
            this.bus.emit(GalleryEvents.Error, ModelErrorType.Update, err.toString());
            console.log(err);
        }
    }

    async removeItem(id) {
        try {
            await this.api.removeItem(id);
            this.items = this.items.filter(el => el.id !== id);
            this.bus.emit(GalleryEvents.Update, this.items);
        } catch (err) {
            this.bus.emit(GalleryEvents.Error, ModelErrorType.Remove, err.toString());
            console.log(err);
        }
    }
}
