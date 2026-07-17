document.addEventListener('DOMContentLoaded', async () => {
    
    // ==========================================
    // 1. LÓGICA DA TELA DE LOGIN (login.html)
    // ==========================================
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Impede a página de recarregar
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorMsg = document.getElementById('loginError');
            const btnSubmit = loginForm.querySelector('button[type="submit"]');

            // Feedback visual: Limpa erros antigos e trava o botão
            errorMsg.textContent = "";
            btnSubmit.textContent = "Verificando...";
            btnSubmit.disabled = true;

            try {
                // Tenta fazer o login no Supabase (usando window.supabase para evitar undefined)
                const { data, error } = await window.supabase.auth.signInWithPassword({ 
                    email: email, 
                    password: password 
                });

                if (error) {
                    // Tratamento de mensagens comuns de erro do Supabase
                    if (error.message.includes("Email not confirmed")) {
                        errorMsg.textContent = "Erro: Confirmação de e-mail ativada. Desative no Supabase.";
                    } else if (error.message.includes("Invalid login credentials")) {
                        errorMsg.textContent = "Erro: E-mail ou senha incorretos.";
                    } else {
                        errorMsg.textContent = "Erro: " + error.message;
                    }
                } else if (data.session) {
                    // Sucesso! Redireciona para o Dashboard
                    window.location.href = "dashboard.html";
                }
            } catch (err) {
                // Captura erros estruturais do JavaScript
                errorMsg.textContent = "Erro Técnico: " + err.message;
            } finally {
                // Restaura o botão caso dê erro (se der sucesso, a página já mudou)
                btnSubmit.textContent = "Entrar";
                btnSubmit.disabled = false;
            }
        });
    }

    // ==========================================
    // 2. LÓGICA DE PROTEÇÃO DE TELAS (dashboard, produtos, etc)
    // ==========================================
    const btnLogout = document.getElementById('btnLogout');
    
    // Se o botão de logout existe na tela, significa que é uma página restrita
    if (btnLogout) {
        try {
            // Verifica se o usuário está logado usando window.supabase
            const { data: { session }, error } = await window.supabase.auth.getSession();
            
            if (!session || error) {
                // Não tem sessão ativa, expulsa de volta pro login
                window.location.replace("login.html");
                return;
            }

            // Pega o nome do usuário antes do "@" e joga na tela (ex: admin@estoque -> admin)
            const userNameSpan = document.getElementById('userName');
            if (userNameSpan && session.user.email) {
                userNameSpan.textContent = session.user.email.split('@')[0];
            }

            // Configura o evento do botão de Sair
            btnLogout.addEventListener('click', async () => {
                await window.supabase.auth.signOut();
                window.location.replace("login.html");
            });

        } catch (err) {
            // Se quebrar a checagem, expulsa por segurança
            console.error("Erro ao checar sessão: ", err);
            window.location.replace("login.html");
        }
    }
});