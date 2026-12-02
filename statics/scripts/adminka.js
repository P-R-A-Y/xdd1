function getCookie(name) {
    const allCookies = document.cookie;
    
    if (!allCookies) return null;

    const cookiesArray = allCookies.split('; ');

    for (let i = 0; i < cookiesArray.length; i++) {
        const cookiePair = cookiesArray[i].split('=');
        
        if (decodeURIComponent(cookiePair[0]) === name) {
            return decodeURIComponent(cookiePair[1] || '');
        }
    }

    return null;
}

const authToken = getCookie('Auth');

if (authToken) {
    console.log('Токен найден');
} else {
    document.body.insertAdjacentHTML('beforeend', `
        <div class="login-panel" style="display: none">
            <p id="serverMessage">Ok, give me your password.</p>
            <input type="text" id="passwd" name="passwd" required minlength="1" maxlength="12" size="12" />
            <input type="button" value="Out with it." onclick="auth();" />
        </div>
    `);

    document.body.insertAdjacentHTML('beforeend', `
        <style>
            .login-panel {
                width: fit-content;
                height: fit-content;

                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);

                background-color: var(--background-color);

                display: flex;
                gap: 8px;
                padding: 28px;
                flex-direction: column;
                border: 1px solid var(--text-color);
                border-radius: 10px;
            }

            .login-panel input {
                color: var(--text-color);
                width: fit-content;
                flex-grow: 1;
                border: 1px solid var(--text-color);
                margin: auto;
                background-color: var(--background-color);
                text-align: center;
                padding: 2px 6px;
                border-radius: 0;
            }

            .login-panel p {
                color: var(--text-color);
                width: fit-content;
                flex-grow: 1;
                margin: auto;
                background-color: var(--background-color);
                text-align: center;
                padding: 2px 6px;
                border-radius: 0;
            }

            .header-delimeter {
                cursor: pointer;
            }
        </style>
    `);

    document.getElementsByClassName("header-delimiter")[0].addEventListener("click", () => {
        document.getElementsByClassName("login-panel")[0].style = "dislay: flex;";
    });
}

async function auth() {
    const password = passwd.value;
    const serverMessage = document.getElementById('serverMessage');

    try {
        const response = await fetch('/admin-6F8A4B6A1C0A9B3A', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ password: password })
        });

        if (!response.ok) {
            try {
                const json = await response.json();
                serverMessage.textContent = json.message || 'Ошибка авторизации';
            } catch (parseError) {
                serverMessage.textContent = 'Сервер не отвечает';
            }
            return;
        }

        const json = await response.json();

        if (json && json.code) {
            const maxAgeSeconds = 34560000;
            document.cookie = `Auth=${encodeURIComponent(json.code)}; path=/; max-age=${maxAgeSeconds}`;
            serverMessage.textContent = 'Yeah, that fits.';
            document.getElementsByClassName("login-panel")[0].style = "display: none";
        } else {
            serverMessage.textContent = 'Неверный формат ответа сервера';
        }
    } catch (error) {
        serverMessage.textContent = 'Сервер не отвечает';
        console.error('error:', error);
    }
}