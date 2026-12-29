import { ApartmentItem } from "../apartment/item.mjs";
import { bindPressFeedback } from "../components/press-feedback.mjs";


export class ApartmentsContainer {
    constructor({container, registry}) {
        this.container = container;
        this.registry = registry;
        this.items = new Map();
    }

    update(apartments) {
        const newIds = new Set(apartments.map(i => i.id));
        for (const [id, item] of this.items.entries()) {
            if (!newIds.has(id)) {
                item.element.remove();
                this.items.delete(id);
            }
        }

        for (const [index, data] of apartments.entries()) {
            let item = this.items.get(data.id);

            if (!item) {
                item = new ApartmentItem(this.registry);
                if (item.element.classList.contains('press-feedback'))
                    bindPressFeedback(item.element);

                this.items.set(data.id, item);
            }

            item.update(data);
            if (this.container.children[index] !== item.element)
                this.container.insertBefore(item.element, this.container.children[index] ?? null);
        }
    }
}
