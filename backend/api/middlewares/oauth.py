from fastapi import Request, status
from starlette._utils import get_route_path
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import JSONResponse

from ...auth.exceptions import CouldNotValidateCredentials, UserNotFound


class OAuthRoutes:
    """Write operations requiring a bearer token, shared with OpenAPI."""
    def __init__(self, prefixes, public_queries):
        self.prefixes = set(prefixes)
        self.public_queries = set(public_queries)

    def requires_token(self, path: str, method: str) -> bool:
        path = path.rstrip('/')
        method = method.upper()
        if method not in {'POST', 'PUT', 'PATCH', 'DELETE'}:
            return False
        if method == 'POST' and path in self.public_queries:
            return False
        return any(path == prefix or path.startswith(prefix + '/') for prefix in self.prefixes)


class OAuthMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, auth_system, routes: OAuthRoutes):
        super().__init__(app)
        self.auth_system = auth_system
        self.routes = routes

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint):
        if self.routes.requires_token(get_route_path(request.scope), request.method):
            scheme, _, token = request.headers.get('Authorization', '').partition(' ')
            try:
                if scheme.lower() != 'bearer' or not token:
                    raise CouldNotValidateCredentials()
                request.state.user = await self.auth_system.user_by_token(request.state.db_session, token)
            except (CouldNotValidateCredentials, UserNotFound):
                return JSONResponse(
                    {'detail': 'Invalid or missing bearer token'},
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    headers={'WWW-Authenticate': 'Bearer'},
                )
        return await call_next(request)
