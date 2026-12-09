import { Page } from "../../pages/page.mjs";
import { AdminPromoItem } from "./item.mjs"
import { PromoEvents } from "../../core/events.mjs";


export class AdminPromoSubpage extends Page {
    constructor({registry, bus}) {
        super({pageContainer: registry.get('promo-subpage'), itemsContainer: registry.get('promo-subpage-container')});

        this.registry = registry;
        this.bus = bus;
        this.items = new Map();
        this.empty = this.pageContainer.querySelector('[name="empty"]');

        this.createButton = this.registry.get('create-promo-button');
        this.createButton.onclick = () => this.bus.emit(PromoEvents.Request.Create);

        this.bus.on(PromoEvents.Update, (promos) => this.promosChanged(promos));
        this.bus.on(PromoEvents.Clear, () => this.clear());
    }

    promosChanged(promos) {
        this.empty.classList.toggle('hidden', promos.length > 0);
        const newIds = new Set(promos.map(i => i.id));
        for (const [id, item] of this.items.entries()) {
            if (!newIds.has(id)) {
                item.element.remove();
                this.items.delete(id);
            }
        }

        for (const data of promos) {
            if (!this.items.has(data.id)) {
                const item = new AdminPromoItem({registry: this.registry, bus: this.bus});
                this.items.set(data.id, item);
                this.pushItemToFront(item.element);
            }
            this.items.get(data.id).update(data);
        }
    }

    clear() {
        super.clear();
        this.items.clear();
        this.empty.classList.add('hidden');
    }
}
