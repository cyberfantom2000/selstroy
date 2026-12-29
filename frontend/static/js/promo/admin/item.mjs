import { ModalEvents, PromoEvents } from "../../core/events.mjs";


export class AdminPromoItem {
    constructor({registry, bus}) {
        this.element = registry.getTemplate('promo-item-admin-template');
        this.image = this.element.querySelector('[name="image"]');
        this.previewButton = this.element.querySelector('[name="preview-button"]');
        this.imageEmpty = this.element.querySelector('[name="image-empty"]');
        this.description = this.element.querySelector('[name="description"]');
        this.publication = this.element.querySelector('[name="publication"]');
        this.draftButton = this.element.querySelector('[name="draft-button"]');

        this.previewButton.onclick = () => bus.emit(ModalEvents.ImageGallery.Open, this.data.imageUrl, {navigable: false});
        this.element.querySelector('[name="edit-button"]').onclick = () => bus.emit(PromoEvents.Request.Edit, this.data);
        this.draftButton.onclick = () => bus.emit(PromoEvents.Request.ToggleDraft, this.data);
        this.element.querySelector('[name="delete-button"]').onclick = () => bus.emit(PromoEvents.Request.Remove, this.data);
    }

    update(data) {
        this.data = data;
        this.description.innerHTML = data.text;
        this.previewButton.classList.toggle('hidden', !data.imageUrl);
        this.imageEmpty.classList.toggle('hidden', Boolean(data.imageUrl));
        if (data.imageUrl)
            this.image.src = data.imageUrl;
        else
            this.image.removeAttribute('src');

        this.publication.textContent = data.isDraft ? 'Черновик' : 'Опубликована';
        this.draftButton.title = data.isDraft ? 'Опубликовать' : 'В черновики';
        this.draftButton.setAttribute('aria-label', this.draftButton.title);
        this.draftButton.classList.toggle('text-primary-500', data.isDraft);
        this.draftButton.classList.toggle('dark:text-primary-500', data.isDraft);
    }
}
