import { ImagesContainer } from "../../components/images-container.mjs";
import { ApartmentEvents } from "../../core/events.mjs";
import { apartmentPagePath } from "../../api/base-urls.mjs";
import { apartmentTypeLabel } from '../type.mjs';
import { AdminApartmentDescription } from "./description.mjs";
import { AdminApartmentFloorsContainer } from "./floors-container.mjs";


export class AdminApartmentItem {
    constructor({registry, bus}) {
        this.bus = bus;
        this.element =  registry.getTemplate('apartment-item-admin-template');

        const actions = this.element.querySelector('[name="layout-actions"]');
        this.removeBtn = actions.querySelector('[name="remove-button"]');
        this.draftBtn = actions.querySelector('[name="draft-button"]');
        this.previewBtn = actions.querySelector('[name="preview-button"]');
        this.pdfUrl = actions.querySelector('[name="pdf-url"]');

        actions.querySelector('[name="edit-button"]').onclick = () => this.bus.emit(ApartmentEvents.Request.Apartment.Edit, this.data);
        this.removeBtn.onclick = () => this.bus.emit(ApartmentEvents.Request.Apartment.Remove, this.data);
        this.draftBtn.onclick = () => this.bus.emit(ApartmentEvents.Request.Apartment.ToggleDraft, this.data);

        this.images = new ImagesContainer({
            container: this.element.querySelector('[name="images-container"]'),
            registry: registry
        });

        this.images.imageClicked = (url) => this.bus.emit(ApartmentEvents.Request.Image.Open, url);
        this.images.imageAddClicked = () => this.bus.emit(ApartmentEvents.Request.Image.Create, {apartmentId: this.data.id});
        this.images.imageEditClicked = (imgData) => this.bus.emit(ApartmentEvents.Request.Image.Edit, imgData);
        this.images.imageRemoveClicked = (imgData) => this.bus.emit(ApartmentEvents.Request.Image.Remove, imgData);

        this.description = new AdminApartmentDescription(this.element.querySelector('[name="description"]'));

        this.floorsCount = this.element.querySelector('[name="floors-count"]');
        this.floors = new AdminApartmentFloorsContainer({
            element: this.element.querySelector('[name="floors-container"]'),
            registry,
        });
        this.floors.addClicked = () => this.bus.emit(ApartmentEvents.Request.Floor.Create, this.floorContext);
        this.floors.itemEditClicked = floor => this.bus.emit(ApartmentEvents.Request.Floor.Edit, {...floor, ...this.floorContext});
        this.floors.itemRemoveClicked = floor => this.bus.emit(ApartmentEvents.Request.Floor.Remove, floor);
    }

    update(data, project) {
        this.data = data;
        const layoutTitle = `${apartmentTypeLabel(data.type)} · ${data.square} м² · ${data.slug}`;
        this.element.querySelector('[name="layout-title"]').textContent = layoutTitle + (data.isDraft ? ' · Черновик' : '');
        this.floorContext = {apartmentId: data.id, totalFloors: data.totalFloors, layoutTitle};
        this.floorsCount.textContent = data.floors.length;
        this.floors.update(data.floors);
        this.updatePreview(project);
        this.pdfUrl.classList.toggle('hidden', !data.pdfUrl);
        if (data.pdfUrl)
            this.pdfUrl.href = data.pdfUrl;
        else
            this.pdfUrl.removeAttribute('href');

        this.images.update(data.images);
        this.description.update(data);
        this.setDraftButtonSelect(data.isDraft);
    }

    updatePreview(project) {
        this.previewBtn.href = apartmentPagePath(project.slug, this.data.slug);
        this.previewBtn.classList.toggle('hidden', project.isDraft || this.data.isDraft);
    }

    setDraftButtonSelect(isDraft) {
        this.draftBtn.title = isDraft ? 'Опубликовать' : 'В черновики';
        this.draftBtn.setAttribute('aria-label', this.draftBtn.title);
        this.draftBtn.classList.toggle('text-primary-500', isDraft);
        this.draftBtn.classList.toggle('dark:text-primary-500', isDraft);
    }
}
