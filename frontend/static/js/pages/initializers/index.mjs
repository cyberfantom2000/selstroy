import { registry, bus } from "./base.mjs";

import { PopupEvents, PromoEvents, ProjectEvents } from "../../core/events.mjs";

import { PromoApi } from "../../api/promo.mjs";
import { PromoStore } from "../../store/promo.mjs";

import { ProjectApi } from "../../api/project.mjs";
import { ProjectStore } from "../../store/project.mjs";
import { ProjectsPreviewContainer } from "../index/projects-container.mjs";

import { ImageCarousel } from "../../components/carousel.mjs";
import { bindPressFeedback } from "../../components/press-feedback.mjs";

import { SiteSettingsApi } from "../../api/settings.mjs";
import { SiteSettingsStore } from "../../store/settings.mjs";
import { IndexSettings } from "../index/site-settings.mjs";


function createPromoCarousel(registry, bus) {
    try {
        registry.register('carousel-dot-template', '#carousel-dot-template');
        registry.register('carousel-slide-template', '#carousel-slide-template');
        registry.register('promo-carousel-container', '#promo-carousel');
        const container = registry.get('promo-carousel-container');
        const carousel = new ImageCarousel({container, registry});

        bus.on(PromoEvents.Update, (items) => {
            const slides = items.filter(item => item.imageUrl).map(item => ({url: item.imageUrl, href: '/promo'}));
            container.classList.toggle('hidden', slides.length === 0);

            carousel.clear();
            carousel.append(slides);

            for (const dot of container.querySelectorAll('[name="dots-container"] button')) {
                dot.classList.add('press-feedback');
                bindPressFeedback(dot);
            }

            carousel.play(20);
        });

        bus.on(PromoEvents.Error, (err) => {
            console.log(err);
            bus.emit(PopupEvents.Message.Err.Show, 'Не удалось загрузить акции. Попробуйте обновить страницу или возвращайтесь позднее');
        });

        return carousel;
    } catch (err) {
        console.log(err);
    }
}

function createProjectsPreviewContainer(registry, bus) {
    try {
        registry.register('projects-preview-container', '#projects-preview-container');
        registry.register('project-preview-template', '#project-preview-item-template');
        registry.register('project-preview-description-template', '#project-preview-description-template');
        const previewContainer = new ProjectsPreviewContainer({registry: registry, bus: bus});

        bus.on(ProjectEvents.Error, (err) => {
            console.log(err);
            bus.emit(PopupEvents.Message.Err.Show, 'Не удалось загрузить список проектов. Попробуйте обновить страницу или возвращайтесь позднее');
        });

        return previewContainer;
    } catch (err) {
        console.log(err);
    }
}


function createIndexSettings(registry, bus) {
    try {
        registry.register('index-settings', '#index-settings');
        return new IndexSettings({registry: registry, bus: bus});
    } catch (err) {
        console.log(err);
        return null;
    }
}


document.addEventListener("DOMContentLoaded", () => {
    const settingsApi = new SiteSettingsApi();
    const settingsStore = new SiteSettingsStore({api: settingsApi, bus: bus});
    const settings = createIndexSettings(registry, bus);
    settingsStore.load();

    const promoApi = new PromoApi();
    const promoStore = new PromoStore({api: promoApi, bus: bus});

    const carousel = createPromoCarousel(registry, bus);
    promoStore.load();

    const projectApi = new ProjectApi();
    const projectStore = new ProjectStore({api: projectApi, bus: bus});

    const projectsPreview = createProjectsPreviewContainer(registry, bus);
    projectStore.load({orderBy: 'position:asc,id:asc'});
});
