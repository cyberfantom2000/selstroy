from fastapi import Request, APIRouter
from fastapi.exception_handlers import http_exception_handler
from fastapi.responses import HTMLResponse, Response
from starlette.convertors import StringConvertor, register_url_convertor
from starlette.exceptions import HTTPException

from ..repository.managers import ModelManager
from ..repository.utils import RESERVED_PROJECT_SLUGS
from .templates import templates


class ApartmentProjectConvertor(StringConvertor):
    regex = rf"(?!(?:{'|'.join(sorted(RESERVED_PROJECT_SLUGS))})(?:/|$))[^/]+"


register_url_convertor('apartment_project', ApartmentProjectConvertor())


class MainViewRouter:
    def __init__(self,
                 project_manager: ModelManager | None = None,
                 apartment_manager: ModelManager | None = None,
                 session_factory=None,
                 *args, **kwargs):
        self.router = APIRouter(*args, **kwargs)
        self.project_manager = project_manager
        self.apartment_manager = apartment_manager
        self.session_factory = session_factory

        self.router.add_api_route('/', self.index, include_in_schema=False)
        self.router.add_api_route('/projects', self.projects, include_in_schema=False)
        self.router.add_api_route('/projects/{slug}', self.project, include_in_schema=False)
        self.router.add_api_route('/promo', self.promo, include_in_schema=False)
        self.router.add_api_route('/gallery', self.gallery, include_in_schema=False)
        self.router.add_api_route('/contacts', self.contacts, include_in_schema=False)
        self.router.add_api_route('/about', self.about, include_in_schema=False)
        self.router.add_api_route('/renovation', self.renovation, include_in_schema=False)
        self.router.add_api_route('/news', self.news, include_in_schema=False)
        self.router.add_api_route('/{project_slug:apartment_project}/{apartment_slug}', self.apartment, include_in_schema=False)

    async def index(self, request: Request) -> HTMLResponse:
        return templates.TemplateResponse(
            request=request,
            name='pages/index.html',
        )

    async def projects(self, request: Request) -> HTMLResponse:
        return templates.TemplateResponse(
            request=request,
            name='pages/projects.html',
        )

    async def project(self, slug: str, request: Request) -> HTMLResponse:
        if not await self._published_entity_exists(request, self.project_manager, slug):
            return await self.not_found(request)

        return templates.TemplateResponse(
            request=request,
            name='pages/project.html',
        )

    async def apartment(self, project_slug: str, apartment_slug: str, request: Request) -> HTMLResponse:
        if self.session_factory is None:
            raise HTTPException(status_code=404)

        async with self.session_factory() as session:
            projects = await self.project_manager.get(
                session=session,
                filters={'slug': project_slug, 'is_draft': False},
                fields=['id'],
                limit=1,
            )
            if not projects:
                raise HTTPException(status_code=404)

            project_id = projects[0]['id']
            apartments = await self.apartment_manager.get(
                session=session,
                filters={'project_id': project_id, 'slug': apartment_slug, 'is_draft': False},
                fields=['id'],
                limit=1,
            )
            if not apartments:
                raise HTTPException(status_code=404)

        return templates.TemplateResponse(
            request=request,
            name='pages/apartment.html',
            context={'project_id': project_id, 'apartment_slug': apartment_slug},
        )

    async def promo(self, request: Request) -> HTMLResponse:
        return templates.TemplateResponse(
            request=request,
            name='pages/promo.html',
        )

    async def gallery(self, request: Request) -> HTMLResponse:
        return templates.TemplateResponse(
            request=request,
            name='pages/gallery.html',
        )

    async def contacts(self, request: Request) -> HTMLResponse:
        return templates.TemplateResponse(
            request=request,
            name='pages/contacts.html',
        )

    async def about(self, request: Request) -> HTMLResponse:
        return templates.TemplateResponse(
            request=request,
            name='pages/about.html',
        )

    async def renovation(self, request: Request) -> HTMLResponse:
        return templates.TemplateResponse(
            request=request,
            name='pages/renovation.html',
        )

    async def news(self, request: Request) -> HTMLResponse:
        return templates.TemplateResponse(
            request=request,
            name='pages/news.html',
        )

    async def not_found(self, request: Request, exc: HTTPException | None = None) -> Response:
        path = request.url.path
        if exc is not None and (path in ('/api', '/static') or path.startswith(('/api/', '/static/'))):
            return await http_exception_handler(request, exc)

        return templates.TemplateResponse(
            request=request,
            name='pages/404.html',
            status_code=404,
        )

    @staticmethod
    async def _published_entity_exists(request: Request, manager: ModelManager | None, slug: str) -> bool:
        """ Check that a published entity with the given slug exists.
        Skip the check when the manager or the database session is unavailable.
        """
        if manager is None:
            return True

        session = getattr(request.state, 'db_session', None)
        if session is None:
            return True

        items = await manager.get(session=session, filters={'slug': slug, 'is_draft': False},
                                  fields=['id'], limit=1)
        return bool(items)
