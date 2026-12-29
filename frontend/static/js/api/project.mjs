import { requestModels, requestAllModels, createModel, removeModel, updateModel, queryModels } from "./model.mjs";
import { ApiUrls } from "./base-urls.mjs";


export class ProjectApi {
    async requestProjects(limit=100, offset=0, fields=[], orderBy) {
        return await requestModels(ApiUrls.project, limit, offset, fields, orderBy);
    }

    async requestAllProjects(fields=[], orderBy) {
        return await requestAllModels(this.requestProjects, fields, orderBy);
    }

    async queryProject(filters=[], fields=[], orderBy) {
        return await queryModels(ApiUrls.project, filters, fields, orderBy);
    }

    async createProject(data) {
        return await createModel(ApiUrls.project, data);
    }

    async removeProject(id) {
        return await removeModel(ApiUrls.project, id);
    }

    async updateProject(data) {
        return await updateModel(ApiUrls.project, data);
    }

    async createProjectDetail(data) {
        return await createModel(ApiUrls.projectDetails, data);
    }

    async updateProjectDetail(data) {
        return await updateModel(ApiUrls.projectDetails, data);
    }

    async removeProjectDetail(id) {
        return await removeModel(ApiUrls.projectDetails, id);
    }
}
