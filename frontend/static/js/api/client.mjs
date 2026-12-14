let adminSession;


export function enableAdminRequests(session) {
    adminSession = session;
}


export async function requestApi(url, options) {
    if (!adminSession)
        return fetch(url, options);

    const target = new URL(url, window.location.origin);
    if (target.origin !== window.location.origin || !target.pathname.startsWith('/api/'))
        return fetch(url, options);

    const send = ({token}) => {
        const headers = new Headers(options.headers);
        headers.set('Authorization', `Bearer ${token}`);
        return fetch(url, {...options, headers, redirect: 'error'});
    };

    const credentials = await adminSession.authorization();
    const response = await send(credentials);
    const challenge = response.headers.get('WWW-Authenticate');
    if (response.status !== 401 || !/^Bearer(?:\s|$)/i.test(challenge ?? ''))
        return response;

    return send(await adminSession.refreshAfter(credentials));
}
