from fastapi import APIRouter, Request, Response, status
from pydantic import BaseModel

from common import settings

from ..auth.auth import AuthSystem

REFRESH_TOKEN_COOKIE = 'refresh_token'
CSRF_TOKEN_COOKIE = 'csrf_token'
NO_STORE = {'Cache-Control': 'no-store'}


class AuthorizeRequest(BaseModel):
    username: str
    password: str
    code_challenge: str
    state: str


class AuthorizeResponse(BaseModel):
    code: str
    state: str


class TokenRequest(BaseModel):
    code: str
    verifier: str
    state: str


class TokenResponse(BaseModel):
    token_type: str
    access_token: str
    expires_in: int


class AuthRouter:
    def __init__(self, auth_system: AuthSystem, *args, **kwargs):
        self.router = APIRouter(*args, **kwargs)
        self.auth_system = auth_system

        self.router.add_api_route(path='/code', endpoint=self.code, methods=['POST'], response_model=AuthorizeResponse)
        self.router.add_api_route(path='/token', endpoint=self.token, methods=['POST'], response_model=TokenResponse)
        self.router.add_api_route(path='/refresh', endpoint=self.refresh, methods=['POST'], response_model=TokenResponse)
        self.router.add_api_route(path='/logout', endpoint=self.logout, methods=['POST'], status_code=204)

        self.auth_type = 'bearer'

    async def code(self, request: Request, data: AuthorizeRequest, response: Response):
        """ Request auth code """
        code, state = await self.auth_system.authorize(
            session=request.state.db_session,
            username=data.username,
            password=data.password,
            code_challenge=data.code_challenge,
            state=data.state,
        )

        response.headers.update(NO_STORE)
        return AuthorizeResponse(code=code, state=state)

    async def token(self, request: Request, data: TokenRequest, response: Response):
        """ Request token family """
        token_family = await self.auth_system.token(
            session=request.state.db_session,
            code=data.code,
            code_verifier=data.verifier,
            state=data.state,
        )

        self._set_session_cookies(response=response, refresh=token_family.refresh, csrf=token_family.csrf)

        return TokenResponse(
            token_type=self.auth_type,
            access_token=token_family.access,
            expires_in=token_family.access_expires_in_secs,
        )

    async def refresh(self, request: Request, response: Response):
        """ Request for refresh token family """
        token_family = await self.auth_system.refresh(
            session=request.state.db_session,
            token=request.cookies.get(REFRESH_TOKEN_COOKIE),
            csrf_cookie=request.cookies.get(CSRF_TOKEN_COOKIE),
            csrf_header=request.headers.get('X-CSRF-Token'),
        )

        self._set_session_cookies(response=response, refresh=token_family.refresh, csrf=token_family.csrf)

        return TokenResponse(
            token_type=self.auth_type,
            access_token=token_family.access,
            expires_in=token_family.access_expires_in_secs,
        )

    async def logout(self, request: Request) -> Response:
        """Revoke the current browser session and clear its cookies after CSRF validation."""
        await self.auth_system.logout(
            session=request.state.db_session,
            token=request.cookies.get(REFRESH_TOKEN_COOKIE),
            csrf_cookie=request.cookies.get(CSRF_TOKEN_COOKIE),
            csrf_header=request.headers.get('X-CSRF-Token'),
        )

        response = Response(status_code=status.HTTP_204_NO_CONTENT, headers=NO_STORE)
        for name in (REFRESH_TOKEN_COOKIE, CSRF_TOKEN_COOKIE):
            response.delete_cookie(
                key=name,
                path='/',
                httponly=name == REFRESH_TOKEN_COOKIE,
                samesite='strict',
                secure=not settings.debug,
            )
        return response

    def _set_session_cookies(self, response: Response, refresh: str, csrf: str):
        response.headers.update(NO_STORE)
        for name, value in ((REFRESH_TOKEN_COOKIE, refresh), (CSRF_TOKEN_COOKIE, csrf)):
            is_http_only = name == REFRESH_TOKEN_COOKIE
            response.set_cookie(
                key=name,
                value=value,
                path='/',
                httponly=is_http_only,
                samesite='strict',
                secure=not settings.debug,
            )

    def __str__(self):
        """ To debug output """
        return f'Name: {self.__class__.__name__}'
