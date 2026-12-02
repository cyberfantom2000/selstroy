import { ImageCarousel } from '../components/carousel.mjs';


const dateFormat = new Intl.DateTimeFormat('ru-RU', {day: 'numeric', month: 'long', year: 'numeric'});


export class NewsItem {
    constructor({registry, bus}) {
        this.element = registry.getTemplate('news-item-template');
        this.title = this.element.querySelector('[name="title"]');
        this.text = this.element.querySelector('[name="text"]');
        this.date = this.element.querySelector('[name="date"]');
        this.imagesKey = null;
        this.carousel = new ImageCarousel({
            container: this.element.querySelector('[name="carousel"]'),
            registry: registry,
            bus: bus,
            enlarge: true,
        });
    }

    update(data) {
        this.id = data.id;
        this.element.dataset.newsId = data.id;
        this.title.textContent = data.title;
        this.text.innerHTML = data.text;
        this.date.dateTime = data.createdAt;
        this.date.textContent = dateFormat.format(new Date(data.createdAt));

        const imagesKey = data.images.map(image => image.id).join(',');
        if (imagesKey !== this.imagesKey) {
            this.imagesKey = imagesKey;
            this.carousel.clear();
            this.carousel.container.classList.toggle('hidden', data.images.length === 0);
            this.carousel.append(data.images);
            this.carousel.showFirst();
        }
    }

    destroy() {
        this.carousel.destroy();
        this.element.remove();
    }
}
