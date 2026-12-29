from pydantic import TypeAdapter, ValidationError
from sqlmodel import SQLModel

from ..repository.exceptions import InvalidQuery


def parse_fields(fields: str | None, model: type[SQLModel]) -> list[str] | None:
    if not fields:
        return None

    requested_fields = fields.split(',')
    if any(field not in model.model_fields for field in requested_fields):
        raise InvalidQuery('Unknown field in the fields parameter')
    return requested_fields


def parse_order_by(order_by: str | None, model: type[SQLModel]) -> tuple:
    """Resolve field:direction pairs to SQLAlchemy expressions on model columns."""
    if not order_by:
        return ()

    expressions = []
    for item in order_by.split(','):
        name, _, direction = item.strip().partition(':')
        if direction not in ('asc', 'desc'):
            raise InvalidQuery('Expected field:asc or field:desc in the order_by parameter')
        if name not in model.model_fields or name not in model.__table__.columns:
            raise InvalidQuery('Unknown field in the order_by parameter')

        column = getattr(model, name)
        expressions.append(column.asc() if direction == 'asc' else column.desc())

    return tuple(expressions)


def parse_filters(filters: dict, model: type[SQLModel]) -> dict:
    parsed = {}
    for name, value in filters.items():
        field = model.model_fields.get(name)
        if field is None:
            continue

        annotation = field.annotation | None
        if isinstance(value, list):
            if name == 'id' and None in value:
                raise InvalidQuery('Invalid value for filter id')
            annotation = list[annotation]

        try:
            parsed[name] = TypeAdapter(annotation).validate_python(value)
        except ValidationError as error:
            raise InvalidQuery(f'Invalid value for filter {name}') from error
    return parsed
