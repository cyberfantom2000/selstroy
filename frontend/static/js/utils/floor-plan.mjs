import { apartmentPagePath } from '../api/base-urls.mjs';


const APARTMENT_PATH = /^\/*([a-z0-9]+(?:-[a-z0-9]+)*)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?([?#].*)?$/;


function floorPlanPath(value, projectSlug) {
    const match = APARTMENT_PATH.exec(value);
    if (!match)
        return null;

    const [, prefix, slug, suffix = ''] = match;
    const project = prefix === 'apartments' ? projectSlug : prefix;
    return project ? apartmentPagePath(project, slug) + suffix : null;
}


export function resolveFloorPlanUrl({path, origin, projectSlug}) {
    const apartmentPath = floorPlanPath(path, projectSlug);
    return apartmentPath ? new URL(apartmentPath, origin).href : null;
}


export function selectFloorPlanApartment(doc, apartmentUrl) {
    const path = apartmentUrl?.replace(/\/+$/, '');
    const projectSlug = path?.split('/')[1];
    for (const group of doc.querySelectorAll('g[id^="app "]')) {
        const selected = Boolean(path) && [...group.querySelectorAll('[id*="/"]')]
            .some(element => floorPlanPath(element.id, projectSlug)?.split(/[?#]/)[0] === path);
        group.classList.toggle('show', selected);
    }
}
