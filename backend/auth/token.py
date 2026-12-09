import uuid
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta
from jose import jwt


@dataclass
class AuthSecrets:
    algorithm: str
    key: str


@dataclass
class TokenConfig:
    access_ttl_minutes: int
    refresh_ttl_days: int


@dataclass
class TokenPayload:
    sub: str
    exp: int
    extra: dict = None


class TokenManager:
    """ Access token manager. Create and decode access token """
    def __init__(self, secrets: AuthSecrets, config: TokenConfig):
        """ Initializer
        :param secrets: token encoding params
        :param config: access token config
        """
        self.secrets = secrets
        self.config = config

    def create_access_token(self, user_id: str, data: dict = None) -> str:
        """ Create new access token
        :param user_id: user unique identifier
        :param data: additional data to encode
        :return: access token string
        """
        expire = datetime.now(timezone.utc) + timedelta(minutes=self.config.access_ttl_minutes)
        claims = {**(data or {}), 'sub': user_id, 'exp': expire}
        return jwt.encode(claims, self.secrets.key, algorithm=self.secrets.algorithm)

    @staticmethod
    def create_simple_token() -> str:
        """ Create new simple token """
        return str(uuid.uuid4())

    def decode(self, token: str) -> TokenPayload:
        """ Decode access token
        :param token: token string
        :return: TokenPayload
        """
        data = jwt.decode(token, self.secrets.key, algorithms=[self.secrets.algorithm],
                          options={'require_exp': True, 'require_sub': True})
        return TokenPayload(sub=data.pop('sub'), exp=data.pop('exp'), extra=data)
