
import { apartmentTypeLabel } from "../type.mjs";


export class AdminApartmentDescription {
    constructor(element) {
        this.square = element.querySelector('[name="square"]');
        this.type = element.querySelector('[name="type"]');
        this.totalFloors = element.querySelector('[name="total-floors"]');
        this.slug = element.querySelector('[name="slug"]');
    }

    update(data) {
        this.square.textContent = data.square ?? '';
        this.type.textContent = apartmentTypeLabel(data.type);
        this.totalFloors.textContent = data.totalFloors ?? '';
        this.slug.textContent = data.slug ?? '';
    }
}
