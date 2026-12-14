from datetime import UTC, datetime
from math import ceil

from fastapi import HTTPException, Request, status
from fastapi.exception_handlers import http_exception_handler
from fastapi.responses import Response

from common import get_logger, settings

from backend.auth.exceptions import *
from backend.repository.exceptions import EntityNotFound
from backend.feedback.exceptions import SmtpError


log = get_logger(settings, 'exception mapper')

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
    AuthException: status.HTTP_500_INTERNAL_SERVER_ERROR,
}


class HttpExceptionMapper:
    """Map backend exceptions to HTTP responses."""
    def __init__(self, app):
        @app.exception_handler(AuthException)
        async def auth_error(request: Request, exc: AuthException) -> Response:
            error_type = next(cls for cls in type(exc).__mro__ if cls in AUTH_STATUS_CODES)
            status_code = AUTH_STATUS_CODES[error_type]
            log.info(f'Map exception {exc.__class__.__name__} to {status_code}')

            headers = {'Cache-Control': 'no-store'}
            if isinstance(exc, TooManyAttempts):
                remaining = (exc.blocked_until - datetime.now(UTC)).total_seconds()
                headers['Retry-After'] = str(max(1, ceil(remaining)))

            error = HTTPException(status_code=status_code, detail=exc.public_message, headers=headers)
            return await http_exception_handler(request=request, exc=error)

        @app.exception_handler(EntityNotFound)
        async def not_found(request, exc):
            """ Handle database EntityNotFound exception"""
            log.info(f'Map exception {exc.__class__.__name__} to 404 Not Found')
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))

        @app.exception_handler(SmtpError)
        async def smtp_error(request, exc):
            """ Handle SMTP exception """
            log.info(f'Map exception {exc.__class__.__name__} to 503 Service Unavailable')
            raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc))
