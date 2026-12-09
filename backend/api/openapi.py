from fastapi.openapi.utils import get_openapi

from common import settings
from .middlewares.oauth import OAuthRoutes


def custom_openapi(app, oauth_routes: OAuthRoutes | None):
    """ Customized openapi scheme """
    def generator() -> dict:
        if app.openapi_schema:
            return app.openapi_schema

        openapi_schema = get_openapi(title=settings.api_title,
                                     version=settings.api_version,
                                     description=settings.api_description,
                                     routes=app.routes)

        if oauth_routes is not None:
            openapi_schema['components']['securitySchemes'] = {
                'BearerAuth': {
                    'type': 'http',
                    'scheme': 'bearer',
                    'bearerFormat': 'JWT',
                    'description': 'Insert access token here',
                }
            }

            for path, methods in openapi_schema['paths'].items():
                for method, operation in methods.items():
                    if oauth_routes.requires_token(path, method):
                        operation['security'] = [{'BearerAuth': []}]

        return openapi_schema

    return generator
