
export const ApiUrls = {
    auth: '/api/auth',
    media: '/api/file',
    project: '/api/project',
    projectDetails: '/api/project/details',
    promo: '/api/promotion',
    news: '/api/news',
    apartment: '/api/apartment',
    apartmentImage: '/api/apartment/image',
    apartmentElement: '/api/apartment/element',
    feedback: '/api/feedback',
    gallery: '/api/gallery',
    settings: '/api/settings',
    searchFilters: '/api/search/apartments/filters',
    searchApartments: '/api/search/apartments'
};

export function projectPagePath(slug) {
    return `/${slug}`;
}

export function apartmentPagePath(projectSlug, apartmentSlug) {
    return `${projectPagePath(projectSlug)}/${apartmentSlug}`;
}
