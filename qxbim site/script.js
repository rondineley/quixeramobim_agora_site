document.addEventListener('DOMContentLoaded', function() {
    // Data atual formatada
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('pt-BR', options);
    
    // Ano atual no rodapé
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    // Menu mobile
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('nav ul');
    
    menuToggle.addEventListener('click', function() {
        navMenu.classList.toggle('show');
    });
    
    // Carregar notícias dinamicamente
    const newsContainer = document.getElementById('news-container');
    const loadMoreBtn = document.getElementById('load-more');
    let currentPage = 1;
    
    function loadNews(page = 1) {
        // Simulação de dados - na prática, você faria uma requisição AJAX
        const mockNews = [
            {
                title: "Prefeitura lança programa de empregos para jovens",
                image: "https://via.placeholder.com/300x200?text=Emprego+Jovem",
                category: "Economia",
                date: "há 2 horas",
                excerpt: "Iniciativa vai oferecer 200 vagas de estágio para estudantes do ensino médio."
            },
            {
                title: "Chuva forte causa alagamentos no centro",
                image: "https://via.placeholder.com/300x200?text=Alagamento",
                category: "Cidade",
                date: "há 4 horas",
                excerpt: "Defesa Civil emite alerta para moradores de áreas baixas."
            },
            {
                title: "Escola municipal ganha prêmio nacional",
                image: "https://via.placeholder.com/300x200?text=Prêmio+Escola",
                category: "Educação",
                date: "há 6 horas",
                excerpt: "Projeto de leitura foi destaque entre mais de 500 escolas do país."
            },
            {
                title: "Time de futebol sub-15 é campeão estadual",
                image: "https://via.placeholder.com/300x200?text=Futebol+Juvenil",
                category: "Esportes",
                date: "Ontem",
                excerpt: "Jovens atletas trazem o troféu para Quixeramobim após 10 anos."
            },
            {
                title: "Feira de artesanato atrai turistas",
                image: "https://via.placeholder.com/300x200?text=Feira+Artesanato",
                category: "Cultura",
                date: "Ontem",
                excerpt: "Evento movimentou a economia local no último final de semana."
            },
            {
                title: "Hospital recebe novos equipamentos",
                image: "https://via.placeholder.com/300x200?text=Equipamentos+Hospital",
                category: "Saúde",
                date: "15/06/2024",
                excerpt: "Investimento de R$ 2 milhões vai melhorar atendimento na região."
            }
        ];
        
        // Limpar container apenas na primeira página
        if (page === 1) {
            newsContainer.innerHTML = '';
        }
        
        // Adicionar notícias ao container
        mockNews.forEach(news => {
            const newsCard = document.createElement('article');
            newsCard.className = 'news-card';
            newsCard.innerHTML = `
                <img src="${news.image}" alt="${news.title}">
                <div class="card-content">
                    <span class="news-category">${news.category}</span>
                    <h3>${news.title}</h3>
                    <p>${news.excerpt}</p>
                    <div class="news-meta">
                        <span>${news.date}</span>
                        <a href="#" class="read-more">Ler mais <i class="fas fa-arrow-right"></i></a>
                    </div>
                </div>
            `;
            newsContainer.appendChild(newsCard);
        });
    }
    
    // Carregar notícias iniciais
    loadNews(currentPage);
    
    // Botão "Carregar Mais"
    loadMoreBtn.addEventListener('click', function() {
        currentPage++;
        loadNews(currentPage);
    });
    
    // Newsletter
    const newsletterForm = document.getElementById('newsletter-form');
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.querySelector('input').value;
        alert(`Obrigado por assinar nossa newsletter! Você receberá as notícias no e-mail: ${email}`);
        this.reset();
    });
    
    // Botão "Voltar ao Topo"
    const backToTopBtn = document.getElementById('back-to-top');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            backToTopBtn.style.display = 'flex';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });
    
    backToTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
});