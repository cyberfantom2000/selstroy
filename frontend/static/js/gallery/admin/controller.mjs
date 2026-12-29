import { Timer } from "../../utils/timer.mjs";
import { EditorController } from '../../core/editor-controller.mjs';
import { GalleryEvents, ModalEvents, PopupEvents, ModelErrorType } from "../../core/events.mjs";


export class AdminGalleryController {
    constructor({bus, store}) {
        this.bus = bus;
        this.store = store;
        this.editor = new EditorController(bus);
        this.retryTimer = new Timer({delay: 10000, singleshot: true});

        this.bus.on(GalleryEvents.Error, (type, error) => this.onError(type, error));

        this.bus.on(GalleryEvents.Request.Open, url => this.bus.emit(ModalEvents.ImageGallery.Open, url, {navigable: false}));

        this.bus.on(GalleryEvents.Request.Create, () => {
            this.bus.emit(ModalEvents.GalleryItem.Open, {
                title: 'Создать объект',
                data: {}
            });
            this.store.loadImages();
        })

        this.bus.on(GalleryEvents.Request.Edit, (data) => {
            this.bus.emit(ModalEvents.GalleryItem.Open,  {
                title: 'Редактировать объект',
                data: data
            });
            this.store.loadImages();
        });

        this.bus.on(GalleryEvents.Request.Remove, (data) => {
            this.bus.emit(ModalEvents.Confirm.Open, {
                type: GalleryEvents.Request.Remove,
                style: 'danger',
                text: 'Удалить объект из галереи? Фотография останется в медиатеке.',
                data: data
            });
        });

        this.bus.on(ModalEvents.Confirm.Confirmed, (payload) => {
            if (payload.type === GalleryEvents.Request.Remove)
                this.store.removeItem(payload.data.id);
        });

        this.bus.on(ModalEvents.GalleryItem.Confirmed, (data) => {
            this.editor.run('gallery-item-modal', () => data.id ? this.store.updateItem(data) : this.store.createItem(data));
        });
    }

    async load() {
        await this.store.load();
    }

    onError(type, error) {
        if (type === ModelErrorType.Load)
            this.retryLoad();

        this.bus.emit(PopupEvents.Message.Err.Show, error);
    }

    retryLoad() {
        this.retryTimer.start(() => {
            this.bus.emit(GalleryEvents.Clear);
            this.load();
        });
    }
}
