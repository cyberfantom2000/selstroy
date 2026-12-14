from fastapi import APIRouter, Request
from fastapi.responses import RedirectResponse, Response

from ..api.authrouter import REFRESH_TOKEN_COOKIE
from ..auth import AuthSystem
from .templates import templates


ADMIN_HEADERS = {'Cache-Control': 'no-store'}


class AdminViewRouter:
    def __init__(self, auth_system: AuthSystem | None = None):
        self.router = APIRouter(prefix='/admin')
        self.auth_system = auth_system

        self.router.add_api_route(path='', endpoint=self.admin, name='admin', include_in_schema=False)
        self.router.add_api_route(path='/login', endpoint=self.admin_login, name='admin_login', include_in_schema=False)

    async def admin(self, request: Request) -> Response:
        if self.auth_system is not None and not await self._has_session(request):
            return RedirectResponse(url=request.url_for('admin_login').path, headers=ADMIN_HEADERS)

        return templates.TemplateResponse(
            request=request,
            name='pages/admin/admin.html',
            context={'with_auth': self.auth_system is not None},
            headers=ADMIN_HEADERS,
        )

    async def admin_login(self, request: Request) -> Response:
        if self.auth_system is None or await self._has_session(request):
            return RedirectResponse(url=request.url_for('admin').path, headers=ADMIN_HEADERS)

        return templates.TemplateResponse(request=request, name='pages/admin/login.html', headers=ADMIN_HEADERS)

    async def _has_session(self, request: Request) -> bool:
        refresh_token = request.cookies.get(REFRESH_TOKEN_COOKIE)
        return await self.auth_system.has_browser_session(session=request.state.db_session, token=refresh_token)
