from ..exceptions import BackendException


class DatabaseException(BackendException):
    """ Based database exception """
    pass


class EntityNotFound(DatabaseException):
    """ Entity not found exception. Thrown when entity not found during CRUD operations """
    def __init__(self, entity, *, public_message: str | None = None):
        if isinstance(entity, str):
            message = entity
            default_message = 'Requested record was not found'
        else:
            message = default_message = f'{entity.__name__} not found'
        self.public_message = public_message if public_message is not None else default_message
        super().__init__(message)


class InvalidSlug(DatabaseException):
    """ Invalid slug exception """
    def __init__(self, slug, *, public_message='Use 1–100 lowercase Latin letters or digits, with single hyphens between groups'):
        self.public_message = public_message
        super().__init__(f'Invalid slug: {slug}')


class InvalidQuery(DatabaseException):
    """An invalid field or filter value was used in a model query."""
    def __init__(self, public_message: str):
        self.public_message = public_message
        super().__init__(public_message)
