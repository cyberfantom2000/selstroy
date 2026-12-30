import { ModalEvents } from "../../core/events.mjs";
import { PANEL_CLASS, CONTENT_CLASS, WRAPPER_CLASS, TABS_ROW_CLASS, TABS_INNER_CLASS, TAB_INACTIVE, TAB_ACTIVE } from "../../components/toggled-images-style.mjs";


export function apartmentImageTabs(apartment) {
    return (apartment.images ?? []).filter(image => image.url).map(image => ({
        key: `image:${image.id}`, label: image.category, url: image.url,
    }));
}


export class ApartmentToggledImages {
    constructor({container, registry, bus}) {
        this.container = container;
        this.registry = registry;
        this.bus = bus;
        this.entries = [];
        this.tabs = [];
        this.activeIndex = -1;

        this.tabsRow = document.createElement('div');
        this.tabsRow.className = `${TABS_ROW_CLASS} shrink-0`;
        this.tabsRow.setAttribute('role', 'group');
        this.tabsRow.setAttribute('aria-label', 'Изображения квартиры');
        this.tabsRowInner = document.createElement('div');
        this.tabsRowInner.className = `${TABS_INNER_CLASS} w-full md:w-auto`;
        this.tabsRow.appendChild(this.tabsRowInner);

        this.panel = document.createElement('div');
        this.panel.className = `${PANEL_CLASS} lg:grow lg:min-h-[400px]`;
        this.panelContent = document.createElement('div');
        this.panelContent.className = CONTENT_CLASS;
        this.panel.appendChild(this.panelContent);

        const wrapper = document.createElement('div');
        wrapper.className = `${WRAPPER_CLASS} lg:justify-start`;
        wrapper.appendChild(this.tabsRow);
        wrapper.appendChild(this.panel);
        this.container.appendChild(wrapper);
    }

    update(apartment) {
        const activeKey = this.entries[this.activeIndex]?.key;
        this.entries = apartmentImageTabs(apartment);
        this.tabsRowInner.replaceChildren();
        this.tabs = [];

        this.entries.forEach((entry, index) => {
            const tab = document.createElement('button');
            tab.type = 'button';
            tab.textContent = entry.label;
            tab.onclick = () => this.select(index);
            this.tabsRowInner.appendChild(tab);
            this.tabs.push(tab);
        });

        const hasTabs = this.entries.length > 0;
        this.tabsRow.classList.toggle('hidden', !hasTabs);
        this.panel.classList.toggle('max-md:rounded-tr-none', hasTabs);
        this.select(Math.max(0, this.entries.findIndex(entry => entry.key === activeKey)));
    }

    select(index) {
        this.activeIndex = index;
        this.tabs.forEach((tab, i) => {
            tab.className = i === index ? TAB_ACTIVE : TAB_INACTIVE;
            tab.setAttribute('aria-pressed', i === index ? 'true' : 'false');
        });

        this.panelContent.replaceChildren();
        const entry = this.entries[index];
        if (!entry) {
            this.panelContent.appendChild(this.createPlaceholder('Изображения отсутствуют'));
            return;
        }

        this.showImage(entry);
    }

    createPlaceholder(text) {
        const placeholder = document.createElement('div');
        placeholder.className = 'absolute inset-0 flex items-center justify-center p-4 text-center text-gray-700 dark:text-gray-300';
        placeholder.textContent = text;
        return placeholder;
    }

    showImage(entry) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'expand-image-trigger relative block w-full h-full cursor-pointer';
        button.setAttribute('aria-label', `Увеличить: ${entry.label}`);
        button.onclick = () => this.bus.emit(ModalEvents.ImageGallery.Open, entry.url, {navigable: false});

        const isFloorImage = entry.label?.trim().toLowerCase() === 'на этаже';
        const placeholder = this.createPlaceholder('Загрузка изображения…');
        const image = document.createElement('img');
        image.className = `relative w-full h-full ${isFloorImage ? 'object-cover' : 'object-contain p-2'}`;
        image.alt = entry.label;
        image.onload = () => {
            placeholder.remove();
            button.appendChild(this.registry.getTemplate('expand-image-icon-template'));
            if (isFloorImage)
                return;

            const background = document.createElement('img');
            background.className = 'pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl dark:opacity-30';
            background.alt = '';
            background.setAttribute('aria-hidden', 'true');
            background.src = image.src;
            button.prepend(background);
        };
        image.onerror = () => {
            button.disabled = true;
            button.replaceChildren(this.createPlaceholder('Не удалось загрузить изображение'));
        };
        image.src = entry.url;

        button.appendChild(placeholder);
        button.appendChild(image);
        this.panelContent.appendChild(button);
    }
}
