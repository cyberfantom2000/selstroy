import { registry, bus } from "./base.mjs";

import { ApartmentEvents, ProjectEvents, PopupEvents, ModelErrorType } from "../../core/events.mjs";
import { ApartmentApi } from "../../api/apartment.mjs";
import { ApartmentStore } from "../../store/apartment.mjs";
import { ProjectApi } from "../../api/project.mjs";
import { ProjectStore } from "../../store/project.mjs";
import { Apartment } from "../apartment/apartment.mjs";
import { GalleryPreview } from "../../components/gallery-preview.mjs";
import { FloorPlanModal } from "../project/floor-plan-modal.mjs";


document.addEventListener("DOMContentLoaded", async () => {
    const apartmentApi = new ApartmentApi();
    const apartmentStore = new ApartmentStore({api: apartmentApi, bus: bus});
    const projectApi = new ProjectApi();
    const projectStore = new ProjectStore({api: projectApi, bus: bus});

    registry.register('apartment-page', '#apartment-page');
    const {projectId, apartmentSlug: slug} = registry.get('apartment-page').dataset;
    registry.register('apartment-loading', '#apartment-loading');
    registry.register('apartment-content', '#apartment-content');
    registry.register('apartment-error', '#apartment-error');
    registry.register('apartment-images', '#apartment-images');
    registry.register('apartment-floor-template', '#apartment-floor-template');
    registry.register('apartment-floors-empty-template', '#apartment-floors-empty-template');
    registry.register('gallery-preview-modal', '#gallery-preview-modal');
    registry.register('floor-plan-modal', '#floor-plan-modal');
    registry.register('expand-floor-button-template', '#expand-floor-button-template');

    const apartment = new Apartment({registry: registry, bus: bus, projectId: projectId, slug: slug});
    const galleryPreview = new GalleryPreview({registry: registry, bus: bus});
    const floorPlanModal = new FloorPlanModal({registry: registry, bus: bus});

    bus.on(ApartmentEvents.Error, (type, err) => {
        if (type !== ModelErrorType.Load)
            return;

        console.log(err);
        bus.emit(PopupEvents.Message.Err.Show, 'Не удалось загрузить квартиру. Попробуйте обновить страницу или возвращайтесь позднее');
    });

    bus.on(ProjectEvents.Error, (type, err) => {
        if (type !== ModelErrorType.Load)
            return;

        console.log(err);
        bus.emit(PopupEvents.Message.Err.Show, 'Не удалось загрузить проект квартиры. Попробуйте обновить страницу или возвращайтесь позднее');
    });

    const loadedApartment = await apartmentStore.loadBySlug({projectId: projectId, slug: slug});
    if (loadedApartment)
        await projectStore.loadById(loadedApartment.projectId);
});
