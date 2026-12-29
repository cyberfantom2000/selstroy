import { registry, bus } from "./base.mjs";

import { PopupEvents, ProjectEvents, ApartmentEvents, SearchEvents } from "../../core/events.mjs";

import { ProjectApi } from "../../api/project.mjs";
import { ProjectStore } from "../../store/project.mjs";

import { ApartmentApi } from "../../api/apartment.mjs";
import { ApartmentStore } from "../../store/apartment.mjs";
import { SearchApi } from "../../api/search.mjs";

import { GalleryPreview } from "../../components/gallery-preview.mjs";
import { ApartmentsFilter } from "../../components/apartments-filter.mjs";

import { Project } from "../project/project.mjs";
import { FloorPlanModal } from "../project/floor-plan-modal.mjs";


function createProject(registry, bus, slug) {
    try {
        registry.register('project-title', '#project-title');
        registry.register('project-carousel', '#project-carousel');
        registry.register('project-description-container', '#project-description-container');
        registry.register('project-toggled-images-container', '#project-toggled-images-container');
        registry.register('project-details', '#project-details');
        registry.register('project-details-container', '#project-details-container');
        registry.register('apartments-title', '#apartments-title');
        registry.register('apartments-search-status', '#apartments-search-status');
        registry.register('apartments-container', '#apartments-container');
        registry.register('apartments-filter-container', '#apartments-filter-container');
        registry.register('apartments-filter-bottom-container', '#apartments-filter-bottom-container');

        registry.register('carousel-dot-template', '#carousel-dot-template');
        registry.register('carousel-slide-template', '#carousel-slide-template');
        registry.register('expand-image-button-template', '#expand-image-button-template');
        registry.register('expand-floor-button-template', '#expand-floor-button-template');
        registry.register('project-description-template', '#project-description-template');
        registry.register('apartment-item-template', '#apartment-item-template');

        const project = new Project({registry: registry, bus: bus, slug: slug});

        bus.on(ProjectEvents.Error, (type, err) => {
            console.log(err);
            bus.emit(PopupEvents.Message.Err.Show, 'Не удалось загрузить проект. Попробуйте обновить страницу или возвращайтесь позднее');
        });

        bus.on(ApartmentEvents.Error, (type, err) => {
            console.log(err);
            bus.emit(PopupEvents.Message.Err.Show, 'Не удалось загрузить квартиры. Попробуйте обновить страницу или возвращайтесь позднее');
        });

        bus.on(SearchEvents.Error, (type, err) => {
            console.log(err);
            bus.emit(PopupEvents.Message.Err.Show, 'Не удалось выполнить поиск квартир. Попробуйте обновить страницу или возвращайтесь позднее');
        });

        return project;
    } catch (err) {
        console.log(err);
    }
}


function createFilter(registry, bus, containerName) {
    try {
        registry.register('apartments-filter-template', '#apartments-filter-template');
        registry.register('apartments-filter-type-template', '#apartments-filter-type-template');

        return new ApartmentsFilter({
            container: registry.get(containerName),
            registry: registry,
            bus: bus,
        });
    } catch (err) {
        console.log(err);
    }
}


function createFloorPlanModal(registry, bus) {
    try {
        registry.register('floor-plan-modal', '#floor-plan-modal');
        return new FloorPlanModal({registry: registry, bus: bus});
    } catch (err) {
        console.log(err);
        return null;
    }
}


function createGalleryPreview(registry, bus) {
    try {
        registry.register('gallery-preview-modal', '#gallery-preview-modal');
        return new GalleryPreview({registry: registry, bus: bus});
    } catch (err) {
        console.log(err);
        return null;
    }
}


document.addEventListener("DOMContentLoaded", () => {
    const projectApi = new ProjectApi();
    const projectStore = new ProjectStore({api: projectApi, bus: bus});

    const apartmentApi = new ApartmentApi();
    const searchApi = new SearchApi();
    const apartmentStore = new ApartmentStore({api: apartmentApi, searchApi: searchApi, bus: bus});

    const path = window.location.pathname;
    const segments = path.split('/').filter(seg => seg !== '');
    const slug = segments[segments.length - 1];

    createProject(registry, bus, slug);
    createFilter(registry, bus, 'apartments-filter-container');
    createFilter(registry, bus, 'apartments-filter-bottom-container');
    createGalleryPreview(registry, bus);
    createFloorPlanModal(registry, bus);

    let projectId = null;

    bus.on(SearchEvents.Request, (filters) => {
        if (projectId)
            apartmentStore.search(projectId, filters);
    });

    projectStore.loadBySlug(slug).then((loadedProject) => {
        if (!loadedProject)
            return;

        projectId = loadedProject.id;
        apartmentStore.loadFilters(projectId);
        apartmentStore.search(projectId, {});
    });
});
