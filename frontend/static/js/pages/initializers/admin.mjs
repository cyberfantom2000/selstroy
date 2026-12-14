import { AuthEvents, PopupEvents } from "../../core/events.mjs";
import { EventBus } from "../../core/event-bus.mjs";
import { DomRegistry } from "../../core/dom-registry.mjs";

import { AuthApi } from '../../api/auth.mjs';
import { enableAdminRequests } from '../../api/client.mjs';
import { AuthSession } from '../../store/auth-session.mjs';
import { AdminSessionController } from '../admin/session-controller.mjs';

import { TooltipModal } from "../../modals/tooltip-modal.mjs";
import { ConfirmModal } from "../../modals/confirm-modal.mjs";
import { ImageViewModal } from "../../modals/image-modal.mjs";
import { HtmlViewModal } from "../../modals/html-view-modal.mjs";
import { EditableFileModal } from "../../modals/file-modal.mjs";

import { MediaApi } from "../../api/media.mjs";
import { MediaStore } from "../../store/media.mjs";
import { AdminMediaController } from "../../media/admin/controller.mjs";
import { AdminMediaSubpage } from "../../media/admin/subpage.mjs";
import { MediaModal } from "../../modals/media-modal.mjs";

import { PromoApi } from "../../api/promo.mjs";
import { PromoStore } from "../../store/promo.mjs";
import { AdminPromoController } from "../../promo/admin/controller.mjs";
import { AdminPromoSubpage } from "../../promo/admin/subpage.mjs";
import { PromoModal } from "../../modals/promo-modal.mjs";

import { NewsApi } from '../../api/news.mjs';
import { NewsStore } from '../../store/news.mjs';
import { AdminNewsController } from '../../news/admin/controller.mjs';
import { AdminNewsSubpage } from '../../news/admin/subpage.mjs';
import { NewsEditor } from '../../news/editor.mjs';
import { GalleryPreview } from '../../components/gallery-preview.mjs';

import { ProjectApi } from "../../api/project.mjs"
import { ProjectStore } from "../../store/project.mjs"
import { AdminProjectController } from "../../projects/admin/controller.mjs";
import { AdminProjectsSubpage } from "../../projects/admin/subpage.mjs"
import { ProjectModal } from "../../modals/project-modal.mjs";
import { ProjectDetailModal } from "../../modals/project-detail-modal.mjs";
import { ProjectImageModal } from '../../modals/project-image-modal.mjs';

import { ApartmentApi } from "../../api/apartment.mjs";
import { ApartmentStore } from "../../store/apartment.mjs";
import { AdminApartmentController } from "../../apartment/admin/controller.mjs";
import { ApartmentModal } from "../../modals/apartment-modal.mjs";
import { ApartmentImageModal } from "../../modals/apartment-image-modal.mjs";
import { ApartmentFloorModal } from "../../modals/apartment-floor-modal.mjs";

import { GalleryApi } from "../../api/gallery.mjs";
import { GalleryStore } from "../../store/gallery.mjs";
import { AdminGalleryController } from "../../gallery/admin/controller.mjs";
import { AdminGallerySubpage } from "../../gallery/admin/subpage.mjs";
import { GalleryItemModal } from "../../modals/gallery-item-modal.mjs";

import { SiteSettingsApi } from "../../api/settings.mjs";
import { SiteSettingsStore } from "../../store/settings.mjs";
import { AdminSettingsController } from "../../settings/admin/controller.mjs";
import { AdminSettingsSubpage } from "../../settings/admin/subpage.mjs";
import { SettingsImageModal } from "../../modals/settings-image-modal.mjs";

import { SubpageNavigator } from "../subpage-navigator.mjs";
import { SubpageLoader } from "../subpage-loader.mjs";
import { SubpageController } from "../subpage-controller.mjs";

import { PopupContainer } from "../../popup/container.mjs";
import { PopupController } from "../../popup/controller.mjs";


function createPopupContainer(bus, registry) {
    try {
        registry.register('popup-container', '#popup-container');
        registry.register('popup-message', '#popup-message-template');
        return new PopupContainer({registry: registry, bus: bus});
    } catch (err) {
        console.log(err);
        return null;
    }
}


function createTooltipModal(bus, registry) {
    try {
        registry.register('tooltip-modal', '#tooltip-modal');
        return new TooltipModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createConfirmModal(bus, registry) {
    try {
        registry.register('confirm-modal', '#confirm-modal');
        return new ConfirmModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createEditableFileModal(bus, registry) {
    try {
        registry.register('editable-file-modal', '#editable-file-modal');
        return new EditableFileModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createImageViewModal(bus, registry) {
    try {
        registry.register('image-view-modal', '#image-view-modal');
        return new ImageViewModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createHtmlViewModal(bus, registry) {
    try {
        registry.register('html-view-modal', '#html-view-modal');
        return new HtmlViewModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createMediaModal(bus, registry) {
    try {
        registry.register('media-modal', '#media-modal');
        return new MediaModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createMediaSubpage(bus, registry) {
    try {
        registry.register('media-subpage', '#media-subpage');
        registry.register('media-subpage-container', '#media-container');
        registry.register('media-item', '#media-item-template');
        registry.register('media-dnd-wrapper', '#media-wrapper');
        registry.register('media-dnd-dropzone', '#media-drop-overlay');
        registry.register('media-choose-button', '#choose-media-button');
        registry.register('media-choose-input', '#choose-media-input');
        return new AdminMediaSubpage({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createPromoModal(bus, registry) {
    try {
        registry.register('promo-modal', '#promo-modal');
        return new PromoModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createPromoSubpage(bus, registry) {
    try {
        registry.register('promo-subpage', '#promo-subpage');
        registry.register('promo-subpage-container', '#promo-container');
        registry.register('create-promo-button', '#create-promo-button');
        registry.register('promo-item-admin-template', '#promo-item-admin-template');
        return new AdminPromoSubpage({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createNewsSubpage(bus, registry) {
    try {
        registry.register('news-subpage', '#news-subpage');
        registry.register('news-editor', '#news-editor');
        registry.register('news-item-template', '#news-item-template');
        registry.register('carousel-dot-template', '#carousel-dot-template');
        registry.register('carousel-slide-template', '#carousel-slide-template');
        registry.register('gallery-preview-modal', '#gallery-preview-modal');
        const editor = new NewsEditor({registry, bus});
        const preview = new GalleryPreview({registry, bus});
        return new AdminNewsSubpage({registry, bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createProjectModal(bus, registry) {
    try {
        registry.register('project-modal', '#project-modal');
        return new ProjectModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createProjectDetailModal(bus, registry) {
    try {
        registry.register('project-detail-modal', '#project-detail-modal');
        registry.register('project-image-modal', '#project-image-modal');
        const imageModal = new ProjectImageModal({registry, bus});
        return new ProjectDetailModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createProjectsSubpage(bus, registry) {
    try {
        registry.register('projects-subpage', '#projects-subpage');
        registry.register('projects-subpage-container', '#projects-container');
        registry.register('create-project-button', '#create-project-button');
        registry.register('project-group-admin-template', '#project-group-admin-template');
        registry.register('project-item-template', '#project-item-template');
        registry.register('project-item-admin-template', '#admin-project-item-template');
        registry.register('project-tag-template', '#project-tag-template');
        registry.register('project-detail-admin-template', '#project-detail-admin-template');
        registry.register('editable-html-template', '#editable-html-template');
        registry.register('apartment-item-template', '#apartment-item-template');
        registry.register('apartment-item-admin-template', '#apartment-item-admin-template');
        registry.register('apartment-floor-template', '#apartment-floor-admin-template');
        return new AdminProjectsSubpage({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createApartmentModal(bus, registry) {
    try {
        registry.register('apartment-modal', '#apartment-modal');
        return new ApartmentModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createApartmentImageModal(bus, registry) {
    try {
        registry.register('apartment-image-modal', '#apartment-image-modal');
        return new ApartmentImageModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createApartmentFloorModal(bus, registry) {
    try {
        registry.register('apartment-floor-modal', '#apartment-floor-modal');
        return new ApartmentFloorModal({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createGallerySubpage(bus, registry) {
    try {
        registry.register('gallery-subpage', '#gallery-subpage');
        registry.register('gallery-subpage-container', '#gallery-items-container');
        registry.register('gallery-item-template', '#gallery-item-template');
        registry.register('create-gallery-item-button', '#create-gallery-item-button');
        return new AdminGallerySubpage({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createGalleryItemModal(bus, registry) {
    try {
        registry.register('gallery-item-modal', '#gallery-item-modal');
        return new GalleryItemModal({registry: registry, bus: bus});
    } catch(err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createSettingsSubpage(bus, registry) {
    try {
        registry.register('settings-subpage', '#settings-subpage');
        registry.register('settings-image-modal', '#settings-image-modal');
        const imageModal = new SettingsImageModal({registry, bus});
        return new AdminSettingsSubpage({registry: registry, bus: bus});
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function createSubpageNavigator(bus, registry) {
    try {
        registry.register('projects-subpage-button', '#projects-page-button');
        registry.register('promo-subpage-button', '#promo-page-button');
        registry.register('news-subpage-button', '#news-page-button');
        registry.register('gallery-subpage-button', '#gallery-page-button');
        registry.register('media-subpage-button', '#media-page-button');
        registry.register('settings-subpage-button', '#settings-page-button');
        return new SubpageNavigator(bus);
    } catch (err) {
        bus.emit(PopupEvents.Message.Err.Show, err);
        console.log(err);
        return null;
    }
}


function initializeAdminTabs(bus, registry) {
    registry.register('editable-image-template', '#editable-image-template');
    registry.register('image-library-item-template', '#image-library-item-template');
    registry.register('selected-image-template', '#selected-image-template');
    registry.register('news-selected-image-template', '#news-selected-image-template');
    registry.register('file-option-template', '#file-option-template');

    const tooltipModal = createTooltipModal(bus, registry);
    const confirmModal = createConfirmModal(bus, registry);
    const editableFileModal = createEditableFileModal(bus, registry);
    const imageModal = createImageViewModal(bus, registry);
    const htmlModal = createHtmlViewModal(bus, registry);

    // TODO Перенести в отложенную инициализацию и создавать это все когда SubpageManager открывает страницу
    const mediaModal = createMediaModal(bus, registry);
    const mediaSubpage = createMediaSubpage(bus, registry);
    const mediaApi = new MediaApi();
    const mediaStore = new MediaStore({api: mediaApi, bus: bus});
    const mediaController = new AdminMediaController({bus: bus, store: mediaStore});

    const promoModal = createPromoModal(bus, registry);
    const promoSubpage = createPromoSubpage(bus, registry);
    const promoApi = new PromoApi();
    const promoStore = new PromoStore({
        api: promoApi,
        bus: bus,
        mediaApi: mediaApi,
        includeDrafts: true,
    });
    const promoController = new AdminPromoController({bus: bus, store: promoStore});

    const newsSubpage = createNewsSubpage(bus, registry);
    const newsApi = new NewsApi();
    const newsStore = new NewsStore({api: newsApi, mediaApi, bus, includeDrafts: true});
    const newsController = new AdminNewsController({bus, store: newsStore});

    const projectModal = createProjectModal(bus, registry);
    const projectDetailModal = createProjectDetailModal(bus, registry);
    const projectsSubpage = createProjectsSubpage(bus, registry);
    const projectsApi = new ProjectApi();
    const projectsStore = new ProjectStore({api: projectsApi, bus: bus, mediaApi: mediaApi});
    const projectsController = new AdminProjectController({bus: bus, store: projectsStore});

    const apartmentModal = createApartmentModal(bus, registry);
    const apartmentImageModal = createApartmentImageModal(bus, registry);
    const floorModal = createApartmentFloorModal(bus, registry);
    const apartmentApi = new ApartmentApi();
    const apartmentStore = new ApartmentStore({api: apartmentApi, bus: bus, mediaApi: mediaApi});
    const apartmentController = new AdminApartmentController({bus: bus, store: apartmentStore});

    const galleryItemModal = createGalleryItemModal(bus, registry);
    const gallerySubpage = createGallerySubpage(bus, registry);
    const galleryApi = new GalleryApi();
    const galleryStore = new GalleryStore({
        api: galleryApi,
        bus: bus,
        mediaApi: mediaApi,
    });
    const galleryController = new AdminGalleryController({bus: bus, store: galleryStore});

    const settingsSubpage = createSettingsSubpage(bus, registry);
    const settingsApi = new SiteSettingsApi();
    const settingsStore = new SiteSettingsStore({
        api: settingsApi,
        bus: bus,
        mediaApi: mediaApi,
    });
    const settingsController = new AdminSettingsController({bus: bus, store: settingsStore});

    const pageNavigator = createSubpageNavigator(bus, registry);
    pageNavigator.bind(registry.get('projects-subpage-button'), projectsSubpage);
    pageNavigator.bind(registry.get('promo-subpage-button'), promoSubpage);
    pageNavigator.bind(registry.get('news-subpage-button'), newsSubpage);
    pageNavigator.bind(registry.get('gallery-subpage-button'), gallerySubpage);
    pageNavigator.bind(registry.get('media-subpage-button'), mediaSubpage);
    pageNavigator.bind(registry.get('settings-subpage-button'), settingsSubpage);

    const pageLoader = new SubpageLoader(bus);
    pageLoader.bind(promoSubpage, async () => { await promoController.load(); });
    pageLoader.bind(mediaSubpage, async () => { await mediaController.load(); });
    pageLoader.bind(gallerySubpage, async () => { await galleryController.load(); });
    pageLoader.bind(settingsSubpage, async () => { await settingsController.load(); });
    pageLoader.bind(projectsSubpage, async () => { 
        await projectsController.load();
        await apartmentController.load();
    });

    const pageController = new SubpageController(bus);
}


document.addEventListener('DOMContentLoaded', () => {
    const bus = new EventBus();
    const registry = new DomRegistry();
    const popupContainer = createPopupContainer(bus, registry);
    const popupController = new PopupController(bus);
    registry.register('admin-session', '#admin-session');
    const element = registry.get('admin-session');
    if (!element) {
        initializeAdminTabs(bus, registry);
        return;
    }

    const api = new AuthApi();
    const session = new AuthSession({api, bus});
    enableAdminRequests(session);
    bus.on(AuthEvents.Ready, () => initializeAdminTabs(bus, registry));

    const controller = new AdminSessionController({element, session, bus});
    controller.start();
});
