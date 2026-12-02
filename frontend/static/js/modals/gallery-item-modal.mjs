import { ModalWithTwoButtons } from "./modal.mjs";
import { ImagePicker } from "../components/image-picker.mjs";
import { GalleryEvents, ModalEvents } from "../core/events.mjs";


const tooltips = {
    'id-tooltip': 'Уникальный идентификатор элемента. Присваевается автоматически, неизменяемый. Служебная информация, не отображается на сайте.',
};


export class GalleryItemModal extends ModalWithTwoButtons {
    constructor({registry, bus}) {
        super(registry.get('gallery-item-modal'));

        this.bus = bus;

        this.windowTitle = this.element.querySelector('[name="title"]');
        this.id = this.element.querySelector('[name="id"]');
        this.picker = new ImagePicker({element: this.element.querySelector('[name="photo-picker"]'), registry});

        for (const button of this.element.querySelectorAll('[role="tooltip"]'))
            button.onclick = () => this.bus.emit(ModalEvents.Tooltip.Open, tooltips[button.name]);

        this.bus.on(ModalEvents.GalleryItem.Open, (payload) => {
            this.setTitle(payload.title ?? 'Добавить элемент');
            this.update(payload.data ?? {});
            this.show();
        });
        this.bus.on(GalleryEvents.Images, images => this.picker.setLibrary(images));

        this.submitClicked = (data) => this.bus.emit(ModalEvents.GalleryItem.Confirmed, data);
        
        this.rejectClicked = () => {
            this.bus.emit(ModalEvents.GalleryItem.Rejected);
            this.picker.resetValidation();
        };
    }

    setTitle(text) {
        this.windowTitle.textContent = text;
    }

    update(data) {
        this.payload = data;
        this.id.textContent = data.id ?? '';
        this.picker.setImage(data.image ?? null);
        this.picker.setLibrary(null);
    }

    data() {
        return {...this.payload, image: this.picker.data()};
    }

    validate() {
        return this.picker.validate();
    }
}
