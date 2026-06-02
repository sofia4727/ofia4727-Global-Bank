const API_URL = 'http://localhost:9080/graphql';

// Función genérica para ejecutar consultas a GraphQL
async function graphqlRequest(query, variables = {}) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, variables })
        });
        const result = await response.json();
        if (result.errors) {
            console.error('GraphQL Error:', result.errors);
            throw new Error(result.errors[0].message);
        }
        return result.data;
    } catch (error) {
        console.error('Request failed:', error);
        throw error;
    }
}

// 1. Registrar Cliente
document.getElementById('clientForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cedula = document.getElementById('clientCedula').value;
    const name = document.getElementById('clientName').value;
    const email = document.getElementById('clientEmail').value;
    const phone = document.getElementById('clientPhone').value;

    const mutation = `
        mutation CreateClient($cedula: String!, $name: String!, $email: String!, $phone: String!) {
            createClient(cedula: $cedula, name: $name, email: $email, phone: $phone) {
                id
                name
            }
        }
    `;

    try {
        const data = await graphqlRequest(mutation, { cedula, name, email, phone });
        document.getElementById('clientMsg').innerText = `✅ Cliente registrado con ID: ${data.createClient.id}`;
        e.target.reset();
        loadClients(); // Actualizar lista
    } catch (error) {
        document.getElementById('clientMsg').innerText = `❌ Error: ${error.message}`;
    }
});

// 2. Otorgar Crédito -> Solicitar Crédito
document.getElementById('creditForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const cedula = document.getElementById('creditCedula').value;
    const amount = parseFloat(document.getElementById('creditAmount').value);
    const category = document.getElementById('creditCategory').value;

    const mutation = `
        mutation SolicitarCredito($cedula: String!, $amount: Float!, $category: Category!) {
            solicitarCredito(cedula: $cedula, amount: $amount, category: $category) {
                id
                status
            }
        }
    `;

    try {
        const data = await graphqlRequest(mutation, { cedula, amount, category });
        document.getElementById('creditMsg').innerText = `✅ Crédito solicitado con éxito. ID: ${data.solicitarCredito.id} (Estado: ${data.solicitarCredito.status})`;
        e.target.reset();
        loadCreditsByCedulaOrAll(); // Actualizar tabla
    } catch (error) {
        document.getElementById('creditMsg').innerText = `❌ Error: ${error.message}`;
    }
});

// 3. Eliminar Cliente
document.getElementById('deleteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!confirm("¿Estás seguro de que deseas eliminar este cliente y todos sus créditos? Esta acción no se puede deshacer.")) {
        return;
    }
    
    const cedula = document.getElementById('deleteCedula').value.trim();

    const mutation = `
        mutation DeleteClient($cedula: String!) {
            deleteClient(cedula: $cedula)
        }
    `;

    try {
        const data = await graphqlRequest(mutation, { cedula });
        if (data.deleteClient) {
            document.getElementById('deleteMsg').innerText = `✅ Cliente con cédula ${cedula} eliminado.`;
            document.getElementById('deleteMsg').style.color = 'var(--success)';
            e.target.reset();
            loadClients();
            loadCreditsByCedulaOrAll();
        } else {
            document.getElementById('deleteMsg').innerText = `❌ No se encontró cliente con cédula ${cedula}.`;
            document.getElementById('deleteMsg').style.color = 'var(--danger, #fc8181)';
        }
    } catch (error) {
        document.getElementById('deleteMsg').innerText = `❌ Error: ${error.message}`;
        document.getElementById('deleteMsg').style.color = 'var(--danger, #fc8181)';
    }
});

// 3. Cargar Lista de Clientes
async function loadClients() {
    const query = `
        query {
            allClients {
                id
                cedula
                name
                email
            }
        }
    `;

    try {
        const data = await graphqlRequest(query);
        const tbody = document.querySelector('#clientsTable tbody');
        tbody.innerHTML = '';
        
        data.allClients.forEach(client => {
            tbody.innerHTML += `
                <tr>
                    <td>${client.id}</td>
                    <td>${client.cedula}</td>
                    <td>${client.name}</td>
                    <td>${client.email}</td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading clients:', error);
    }
}



// 5. Cargar Todos los Créditos o Por Cédula
async function loadCreditsByCedulaOrAll() {
    const cedula = document.getElementById('searchCedula').value.trim();
    
    let query, variables;
    
    if (cedula) {
        query = `
            query CreditsByCedula($cedula: String!) {
                creditsByCedula(cedula: $cedula) {
                    id
                    amount
                    status
                    category
                    client {
                        name
                        cedula
                    }
                }
            }
        `;
        variables = { cedula };
    } else {
        query = `
            query {
                allCredits {
                    id
                    amount
                    status
                    category
                    client {
                        name
                        cedula
                    }
                }
            }
        `;
        variables = {};
    }

    try {
        const data = await graphqlRequest(query, variables);
        const credits = cedula ? data.creditsByCedula : data.allCredits;
        
        const tbody = document.querySelector('#allCreditsTable tbody');
        tbody.innerHTML = '';
        
        if (!credits || credits.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center">No se encontraron créditos</td></tr>`;
            return;
        }

        credits.forEach(credit => {
            const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' });
            tbody.innerHTML += `
                <tr>
                    <td>#${credit.id}</td>
                    <td>${credit.client.name} (${credit.client.cedula})</td>
                    <td>${credit.category}</td>
                    <td>${formatter.format(credit.amount)}</td>
                    <td><span class="status-badge status-${credit.status}">${credit.status}</span></td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading credits by cedula or all:', error);
    }
}

// Cargar datos iniciales
loadClients();
loadCreditsByCedulaOrAll();
