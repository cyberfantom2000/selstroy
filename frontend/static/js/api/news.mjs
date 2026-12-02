import { ApiUrls } from './base-urls.mjs';
import { requestModels, requestAllModels, queryModels, createModel, updateModel, removeModel } from './model.mjs';


export class NewsApi {
    async request(limit = 100, offset = 0, fields = []) {
        return await requestModels(ApiUrls.news, limit, offset, fields);
    }

    async requestAll() {
        return await requestAllModels(this.request);
    }

    async query(filters) {
        return await queryModels(ApiUrls.news, filters);
    }

    async create(data) {
        return await createModel(ApiUrls.news, data);
    }

    async update(data) {
        return await updateModel(ApiUrls.news, data);
    }

    async remove(id) {
        return await removeModel(ApiUrls.news, id);
    }
}
