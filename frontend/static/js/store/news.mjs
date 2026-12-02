import { NewsEvents, ModelErrorType } from '../core/events.mjs';
import { normalizeFile, denormalize } from './common.mjs';


function normalizeNews(data) {
    return {
        id: data.id,
        title: data.title,
        text: data.text,
        isDraft: data.is_draft,
        createdAt: data.created_at,
        images: data.images.map(normalizeFile),
    };
}


function denormalizeNews(data) {
    const result = denormalize(data, {id: 'id', title: 'title', text: 'text', isDraft: 'is_draft'});
    if ('images' in data)
        result.images_ids = data.images.map(image => image.id);

    return result;
}


export class NewsStore {
    constructor({api, bus, includeDrafts = false, mediaApi = null}) {
        this.api = api;
        this.bus = bus;
        this.mediaApi = mediaApi;
        this.includeDrafts = includeDrafts;
        this.posts = [];
        this.requestId = 0;
        this.imagesRequestId = 0;
    }

    async load() {
        const requestId = ++this.requestId;
        let result = null;
        try {
            const data = this.includeDrafts ? await this.api.requestAll() : await this.api.query({is_draft: false});
            if (requestId === this.requestId) {
                this.posts = data.map(normalizeNews).filter(post => this.includeDrafts || !post.isDraft);
                this.bus.emit(NewsEvents.Update, this.posts);
                result = this.posts;
            }
        } catch (error) {
            if (requestId === this.requestId)
                this.bus.emit(NewsEvents.Error, ModelErrorType.Load, error.toString());
        }
        return result;
    }

    async save(data) {
        ++this.requestId;
        const type = data.id ? ModelErrorType.Update : ModelErrorType.Create;
        try {
            const payload = denormalizeNews(data);
            const reply = data.id ? await this.api.update(payload) : await this.api.create(payload);
            const post = normalizeNews(reply);
            this.posts = this.posts.filter(item => item.id !== post.id);
            if (this.includeDrafts || !post.isDraft)
                this.posts.push(post);

            this.posts.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id.localeCompare(a.id));
            this.bus.emit(NewsEvents.Update, this.posts);
            return post;
        } catch (error) {
            this.bus.emit(NewsEvents.Error, type, error.toString());
            return null;
        } finally {
            ++this.requestId;
        }
    }

    async remove(id) {
        ++this.requestId;
        try {
            await this.api.remove(id);
            this.posts = this.posts.filter(post => post.id !== id);
            this.bus.emit(NewsEvents.Update, this.posts);
            return true;
        } catch (error) {
            this.bus.emit(NewsEvents.Error, ModelErrorType.Remove, error.toString());
            return false;
        } finally {
            ++this.requestId;
        }
    }

    async loadImages() {
        const requestId = ++this.imagesRequestId;
        try {
            const data = await this.mediaApi.requestAllFilesDescriptors();
            if (requestId === this.imagesRequestId) {
                const images = data.filter(file => /^(png|jpe?g|webp|gif|avif)$/i.test(file.ext.replace(/^\./, '')));
                this.bus.emit(NewsEvents.Images, images.map(file => ({...normalizeFile(file), name: file.name})));
            }
        } catch (error) {
            if (requestId === this.imagesRequestId)
                this.bus.emit(NewsEvents.Error, 'images', error.toString());
        }
    }
}
