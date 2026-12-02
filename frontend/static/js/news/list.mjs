import { NewsItem } from './item.mjs';
import { NewsEvents } from '../core/events.mjs';


export class NewsList {
    constructor({element, registry, bus}) {
        this.element = element;
        this.registry = registry;
        this.bus = bus;
        this.items = new Map();
        this.container = element.querySelector('[name="news-list"]');
        this.empty = element.querySelector('[name="news-empty"]');

        this.bus.on(NewsEvents.Update, posts => this.update(posts));
        this.bus.on(NewsEvents.State, ({busy}) => {
            this.element.setAttribute('aria-busy', String(busy));
            for (const button of this.element.querySelectorAll('[data-news-action]'))
                button.disabled = busy;
        });
    }

    createItem() {
        return new NewsItem({registry: this.registry, bus: this.bus});
    }

    update(posts) {
        const ids = new Set(posts.map(post => post.id));
        for (const [id, item] of this.items) {
            if (!ids.has(id)) {
                item.destroy();
                this.items.delete(id);
            }
        }

        posts.forEach((data, index) => {
            if (!this.items.has(data.id))
                this.items.set(data.id, this.createItem());

            const item = this.items.get(data.id);
            item.update(data);

            if (this.container.children[index] !== item.element)
                this.container.insertBefore(item.element, this.container.children[index] ?? null);
        });

        this.empty.classList.toggle('hidden', posts.length !== 0);
    }
}
