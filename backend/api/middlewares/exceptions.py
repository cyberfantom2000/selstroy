from datetime import UTC, datetime
from math import ceil

from fastapi import HTTPException, Request, status
from fastapi.exception_handlers import http_exception_handler
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, Response
from sqlalchemy.exc import IntegrityError

from common import get_logger, settings

from backend.auth.exceptions import (
    AuthException, CodeAlreadyUsed, CsrfFailed, InvalidCode, InvalidCredentials, PkceFailed,
    RefreshReuseDetected, RefreshTokenExpired, RefreshUnknownToken, TooManyAttempts,
)
from backend.repository.exceptions import DatabaseException, EntityNotFound, InvalidQuery, InvalidSlug


log = get_logger(settings, 'exception mapper')

SLUG_CONSTRAINTS = {'ix_project_slug', 'uq_apartment_project_slug'}
REFERENCE_CONSTRAINTS = {
    'apartment_project_id_fkey',
    'apartelement_apartment_id_fkey',
    'apartimage_apartment_id_fkey',
    'galleryitem_image_id_fkey',
    'projectdetails_project_id_fkey',
}

AUTH_STATUS_CODES = {
    InvalidCredentials: status.HTTP_401_UNAUTHORIZED,
    TooManyAttempts: status.HTTP_429_TOO_MANY_REQUESTS,
    InvalidCode: status.HTTP_400_BAD_REQUEST,
    PkceFailed: status.HTTP_400_BAD_REQUEST,
    CodeAlreadyUsed: status.HTTP_400_BAD_REQUEST,
    RefreshUnknownToken: status.HTTP_401_UNAUTHORIZED,
    RefreshTokenExpired: status.HTTP_401_UNAUTHORIZED,
    RefreshReuseDetected: status.HTTP_401_UNAUTHORIZED,
    CsrfFailed: status.HTTP_403_FORBIDDEN,
}


class HttpExceptionMapper:
    """Map backend exceptions to HTTP responses."""
    def __init__(self, app):
        @app.exception_handler(Exception)
        @app.exception_handler(DatabaseException)
        async def server_error(request: Request, exc: Exception) -> Response:
            log.error(msg=f'Unhandled {exc.__class__.__name__} in {request.method} {request.url.path}', exc_info=exc)
            error = HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail='Internal Server Error',
                headers={'Cache-Control': 'no-store'},
            )
            return await http_exception_handler(request=request, exc=error)

        @app.exception_handler(AuthException)
        async def auth_error(request: Request, exc: AuthException) -> Response:
            error_type = next((cls for cls in type(exc).__mro__ if cls in AUTH_STATUS_CODES), None)
            if error_type is None:
                return await server_error(request=request, exc=exc)

            status_code = AUTH_STATUS_CODES[error_type]
            log.info(f'Map exception {exc.__class__.__name__} to {status_code}')

            headers = {'Cache-Control': 'no-store'}
            if isinstance(exc, TooManyAttempts):
                remaining = (exc.blocked_until - datetime.now(UTC)).total_seconds()
                headers['Retry-After'] = str(max(1, ceil(remaining)))

            error = HTTPException(status_code=status_code, detail=exc.public_message, headers=headers)
            return await http_exception_handler(request=request, exc=error)

        @app.exception_handler(EntityNotFound)
        async def not_found(request: Request, exc: EntityNotFound) -> Response:
            """Return 404 when a requested record or file cannot be found."""
            log.info(f'Map exception {exc.__class__.__name__} to 404')
            error = HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=exc.public_message)
            return await http_exception_handler(request=request, exc=error)

        @app.exception_handler(InvalidSlug)
        @app.exception_handler(InvalidQuery)
        async def invalid_request(request: Request, exc: InvalidSlug | InvalidQuery) -> Response:
            log.info(f'Map exception {exc.__class__.__name__} to 422')
            error = HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, detail=exc.public_message)
            return await http_exception_handler(request=request, exc=error)

        @app.exception_handler(RequestValidationError)
        async def invalid_input(request: Request, exc: RequestValidationError) -> Response:
            details = [{key: error[key] for key in ('loc', 'msg', 'type')} for error in exc.errors()]
            return JSONResponse(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, content={'detail': details})

        @app.exception_handler(IntegrityError)
        async def integrity_error(request: Request, exc: IntegrityError) -> Response:
            # SQLAlchemy's asyncpg adapter exposes the SQLSTATE. The driver exception carries the constraint name.
            sqlstate = getattr(exc.orig, 'sqlstate', None)
            driver_error = getattr(exc.orig, '__cause__', None)
            constraint = getattr(driver_error, 'constraint_name', None)
            if sqlstate == '23505' and constraint in SLUG_CONSTRAINTS:
                error = HTTPException(status_code=status.HTTP_409_CONFLICT, detail='This URL slug is already in use')
            elif sqlstate == '23503' and constraint in REFERENCE_CONSTRAINTS:
                error = HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='A referenced record was not found')
            else:
                return await server_error(request=request, exc=exc)

            log.info(f'Map integrity constraint {constraint} to {error.status_code}')
            return await http_exception_handler(request=request, exc=error)
