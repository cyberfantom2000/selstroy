import { ModalWithTwoButtons } from "./modal.mjs";
import { ModalEvents, PromoEvents } from "../core/events.mjs";
import { ImagePicker } from "../components/image-picker.mjs";
import { isEmpty, toggleOutlineRed } from "../utils/utils.mjs";


const tooltips = {
    'id-tooltip': 'Уникальный идентификатор элемента. Присваевается автоматически, неизменяемый. Служебная информация, не отображается на сайте.',
    'is-draft-tooltip': 'Черновик не отображается страницах, видимых пользователю. Подходит для того чтобы временно или постоянно скрыть элемент, не удаляя его.',
    'description-tooltip': 'Текст акции. Отображается в элементе. Для форматирования текста необходимо использовать html разметку и классы tailwind'
};


export class PromoModal extends ModalWithTwoButtons {
    constructor({registry, bus}) {
        super(registry.get('promo-modal'));

        this.bus = bus;

        this.windowTitle = this.element.querySelector('[name="title"]');
        this.id = this.element.querySelector('[name="id-input"]');
        this.draftCheckbox = this.element.querySelector('[name="is-draft-input"]');
        this.description = this.element.querySelector('[name="description-input"]');

        this.picker = new ImagePicker({element: this.element.querySelector('[name="photo-picker"]'), registry});

        for (const button of this.element.querySelectorAll('[role="tooltip"]'))
            button.onclick = () => this.bus.emit(ModalEvents.Tooltip.Open, tooltips[button.name]);

        this.bus.on(ModalEvents.Promo.Open, (payload) => {
            this.setTitle(payload.title);
            this.update(payload.data);
            this.show();
        });

        this.bus.on(PromoEvents.Images, images => this.picker.setLibrary(images));

        this.submitClicked = (data) => this.bus.emit(ModalEvents.Promo.Confirmed, data);
        
        this.rejectClicked = () => {
            this.bus.emit(ModalEvents.Promo.Rejected);
            this.resetInputOutline();
        };
    }

    setTitle(text) {
        this.windowTitle.textContent = text;
    }

    update(data) {
        this.id.textContent = data.id ?? '';
        this.draftCheckbox.checked = data.isDraft ?? true;
        this.description.value = data.text ?? '';

        this.resetInputOutline();
        this.picker.setImage(data.imageId ? {id: data.imageId, url: data.imageUrl} : null);
        this.picker.setLibrary(null);
    }

    data() {
        let result = {
            isDraft: this.draftCheckbox.checked,
            imageId: this.picker.data()?.id ?? '',
            text: this.description.value
        };

        if (this.id.textContent !== '')
            result.id = this.id.textContent;

        return result;
    }

    validate() {
        const imageValid = this.picker.validate();
        const textMissing = isEmpty(this.description.value);
        toggleOutlineRed(this.description, textMissing);

        return imageValid && !textMissing;
    }

    resetInputOutline() {
        for (const input of this.element.querySelectorAll('input, textarea'))
            toggleOutlineRed(input, false);

        this.picker.resetValidation();
    }
}
