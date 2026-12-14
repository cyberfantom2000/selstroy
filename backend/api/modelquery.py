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
