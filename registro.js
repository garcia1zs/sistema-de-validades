document.addEventListener('DOMContentLoaded', () => {
    const registroForm = document.getElementById('registroForm');
    
    if (registroForm) {
        registroForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const errorMsg = document.getElementById('registroError');
            const successMsg = document.getElementById('registroSuccess');
            const btnSubmit = registroForm.querySelector('button[type="submit"]');

            // Limpa mensagens anteriores
            errorMsg.textContent = "";
            successMsg.textContent = "";
            btnSubmit.textContent = "Criando...";
            btnSubmit.disabled = true;

            try {
                // Comando do Supabase para criar usuário
                const { data, error } = await supabase.auth.signUp({
                    email: email,
                    password: password,
                });

                if (error) {
                    errorMsg.textContent = "Erro ao criar: " + error.message;
                } else {
                    successMsg.textContent = "Usuário criado com sucesso! Redirecionando...";
                    
                    // Aguarda 2 segundos para a pessoa ler a mensagem e joga pro login
                    setTimeout(() => {
                        window.location.href = "dashboard.html";
                    }, 2000);
                }
            } catch (err) {
                errorMsg.textContent = "Erro Técnico: " + err.message;
            } finally {
                btnSubmit.textContent = "Criar Conta";
                btnSubmit.disabled = false;
            }
        });
    }
});