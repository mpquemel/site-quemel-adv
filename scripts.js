/**
 * Melhym Quemel - Site v2
 * Scripts de Acessibilidade e Interatividade
 * WCAG 2.2 AA Compliant
 */

(function() {
  'use strict';

  // ============================================
  // UTILITÁRIOS
  // ============================================
  
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  
  // Debounce para performance
  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  // ============================================
  // GERENCIAMENTO DE TEMA (Claro/Escuro)
  // ============================================
  
  const ThemeManager = {
    STORAGE_KEY: 'mq-theme',
    
    init() {
      this.themeToggle = $('#theme-toggle');
      if (!this.themeToggle) return;
      
      // Carregar tema salvo ou detectar preferência do sistema
      const savedTheme = localStorage.getItem(this.STORAGE_KEY);
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      if (savedTheme) {
        this.setTheme(savedTheme);
      } else if (prefersDark) {
        this.setTheme('dark');
      }
      
      this.themeToggle.addEventListener('click', () => this.toggle());
    },
    
    setTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem(this.STORAGE_KEY, theme);
      this.announceThemeChange(theme);
    },
    
    toggle() {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      this.setTheme(next);
    },
    
    announceThemeChange(theme) {
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');
      announcement.className = 'sr-only';
      announcement.textContent = `Tema ${theme === 'dark' ? 'escuro' : 'claro'} ativado`;
      document.body.appendChild(announcement);
      
      setTimeout(() => announcement.remove(), 1000);
    }
  };

  // ============================================
  // GERENCIAMENTO DE TAMANHO DE FONTE
  // ============================================
  
  const FontSizeManager = {
    STORAGE_KEY: 'mq-font-size',
    SIZES: ['normal', 'large', 'larger'],
    currentIndex: 0,
    
    init() {
      this.fontToggle = $('#font-size-toggle');
      if (!this.fontToggle) return;
      
      // Carregar tamanho salvo
      const savedSize = localStorage.getItem(this.STORAGE_KEY);
      if (savedSize) {
        this.currentIndex = this.SIZES.indexOf(savedSize);
        this.apply();
      }
      
      this.fontToggle.addEventListener('click', () => this.cycle());
    },
    
    cycle() {
      this.currentIndex = (this.currentIndex + 1) % this.SIZES.length;
      this.apply();
      this.save();
      this.announce();
    },
    
    apply() {
      const size = this.SIZES[this.currentIndex];
      if (size === 'normal') {
        document.documentElement.removeAttribute('data-font-size');
      } else {
        document.documentElement.setAttribute('data-font-size', size);
      }
    },
    
    save() {
      localStorage.setItem(this.STORAGE_KEY, this.SIZES[this.currentIndex]);
    },
    
    announce() {
      const size = this.SIZES[this.currentIndex];
      const labels = {
        normal: 'Tamanho de fonte normal',
        large: 'Fonte grande',
        larger: 'Fonte muito grande'
      };
      
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.className = 'sr-only';
      announcement.textContent = labels[size];
      document.body.appendChild(announcement);
      
      setTimeout(() => announcement.remove(), 1000);
    }
  };

  // ============================================
  // LEITOR DE SLOGAN (TTS)
  // ============================================
  
  const SloganReader = {
    init() {
      this.btn = $('#btn-slogan');
      if (!this.btn) return;
      
      this.slogan = "Do Código Fonte ao Código Legal: Eu audito a justiça em ambos.";
      this.isPlaying = false;
      
      this.btn.addEventListener('click', () => this.toggle());
    },
    
    toggle() {
      if (this.isPlaying) {
        this.stop();
      } else {
        this.play();
      }
    },
    
    play() {
      if (!window.speechSynthesis) {
        alert('Seu navegador não suporta síntese de voz.');
        return;
      }
      
      // Cancelar qualquer fala anterior
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(this.slogan);
      utterance.lang = 'pt-BR';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      // Tentar encontrar voz em português
      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find(v => v.lang.startsWith('pt'));
      if (ptVoice) utterance.voice = ptVoice;
      
      utterance.onstart = () => {
        this.isPlaying = true;
        this.btn.setAttribute('aria-pressed', 'true');
        this.btn.innerHTML = '<span aria-hidden="true">⏹</span> Parar';
      };
      
      utterance.onend = () => {
        this.isPlaying = false;
        this.btn.setAttribute('aria-pressed', 'false');
        this.btn.innerHTML = '<span aria-hidden="true">🔊</span> Ouvir Slogan';
      };
      
      window.speechSynthesis.speak(utterance);
    },
    
    stop() {
      window.speechSynthesis.cancel();
      this.isPlaying = false;
      this.btn.setAttribute('aria-pressed', 'false');
      this.btn.innerHTML = '<span aria-hidden="true">🔊</span> Ouvir Slogan';
    }
  };

  // ============================================
  // NAVEGAÇÃO SUAVE E FOCO
  // ============================================
  
  const SmoothNavigation = {
    init() {
      // Smooth scroll para links de âncora
      $$('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
          const target = $(link.getAttribute('href'));
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            target.focus({ preventScroll: true });
          }
        });
      });
      
      // Atualizar link ativo no scroll
      this.updateActiveLink();
      window.addEventListener('scroll', debounce(() => this.updateActiveLink(), 100));
    },
    
    updateActiveLink() {
      const sections = $$('section[id]');
      const navLinks = $$('.nav-list a');
      
      let current = '';
      
      sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (scrollY >= sectionTop) {
          current = section.getAttribute('id');
        }
      });
      
      navLinks.forEach(link => {
        link.removeAttribute('aria-current');
        if (link.getAttribute('href') === `#${current}`) {
          link.setAttribute('aria-current', 'page');
        }
      });
    }
  };

  // ============================================
  // ACESSIBILIDADE: SKIP LINKS E FOCO
  // ============================================
  
  const FocusManager = {
    init() {
      // Garantir que elementos com foco sejam visíveis
      document.addEventListener('focusin', (e) => {
        const element = e.target;
        if (element.classList.contains('skip-link')) return;
        
        // Scroll suave para elemento focado se necessário
        const rect = element.getBoundingClientRect();
        if (rect.top < 80) { // 80px para compensar header sticky
          window.scrollBy({ top: rect.top - 100, behavior: 'smooth' });
        }
      });
      
      // Adicionar :focus-visible polyfill para navegadores antigos
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          document.body.classList.add('keyboard-navigation');
        }
      });
      
      document.addEventListener('mousedown', () => {
        document.body.classList.remove('keyboard-navigation');
      });
    }
  };

  // ============================================
  // ANÚNCIOS AO CARREGAR PÁGINA
  // ============================================
  
  const PageAnnouncer = {
    init() {
      // Anunciar carregamento da página para leitores de tela
      const main = $('#main-content');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
      }
    }
  };

  // ============================================
  // CARDS INTERATIVOS
  // ============================================
  
  const InteractiveCards = {
    init() {
      // Adicionar efeito de hover melhorado para cards
      $$('.card').forEach(card => {
        card.addEventListener('mouseenter', () => {
          card.style.transform = 'translateY(-4px)';
        });
        
        card.addEventListener('mouseleave', () => {
          card.style.transform = 'translateY(0)';
        });
      });
      
      // Badge NVDA com animação suave
      const nvdaBadge = $('.nvda-badge-img');
      if (nvdaBadge) {
        nvdaBadge.addEventListener('load', () => {
          nvdaBadge.classList.add('loaded');
        });
      }
    }
  };

  // ============================================
  // PREVENÇÃO DE ERROS COMUNS
  // ============================================
  
  const ErrorPrevention = {
    init() {
      // Prevenir cliques acidentais em links externos
      $$('a[target="_blank"]').forEach(link => {
        if (!link.getAttribute('rel')) {
          link.setAttribute('rel', 'noopener noreferrer');
        }
      });
      
      // Validar formulários (se houver no futuro)
      $$('form').forEach(form => {
        form.addEventListener('submit', (e) => {
          const required = $$('[required]', form);
          let valid = true;
          
          required.forEach(field => {
            if (!field.value.trim()) {
              valid = false;
              field.setAttribute('aria-invalid', 'true');
            } else {
              field.removeAttribute('aria-invalid');
            }
          });
          
          if (!valid) {
            e.preventDefault();
          }
        });
      });
    }
  };

  // ============================================
  // ESTILOS AUXILIARES PARA ACESSIBILIDADE
  // ============================================
  
  const injectA11yStyles = () => {
    const styles = document.createElement('style');
    styles.textContent = `
      /* Screen reader only */
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      
      /* Foco visível para navegação por teclado */
      .keyboard-navigation *:focus,
      .keyboard-navigation *:focus-visible {
        outline: 3px solid var(--brand-primary);
        outline-offset: 2px;
      }
      
      /* Reduzir movimento quando preferido */
      @media (prefers-reduced-motion: reduce) {
        *,
        *::before,
        *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
      }
      
      /* Alto contraste */
      @media (prefers-contrast: high) {
        * {
          border-color: currentColor !important;
        }
      }
    `;
    document.head.appendChild(styles);
  };

  // ============================================
  // REGISTRO DO SERVICE WORKER (PWA)
  // ============================================
  const registerServiceWorker = () => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
          .then(registration => {
            console.log('👷 Service Worker registrado com sucesso no escopo: ', registration.scope);
          })
          .catch(err => {
            console.error('Falha ao registrar o Service Worker: ', err);
          });
      });
    }
  };

  // ============================================
  // INICIALIZAÇÃO
  // ============================================
  
  const init = () => {
    // Injetar estilos de acessibilidade
    injectA11yStyles();
    
    // Inicializar módulos
    ThemeManager.init();
    FontSizeManager.init();
    SloganReader.init();
    SmoothNavigation.init();
    FocusManager.init();
    PageAnnouncer.init();
    InteractiveCards.init();
    ErrorPrevention.init();
    
    // Iniciar PWA
    registerServiceWorker();
    
    console.log('🧿 Site Melhym Quemel v2 - Carregado com sucesso');
    console.log('♿ Acessibilidade: WCAG 2.2 AA compliant');
  };

  // Iniciar quando DOM estiver pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expor API global para debug
  window.MQ = {
    theme: ThemeManager,
    fontSize: FontSizeManager,
    version: '2.1.0'
  };

})();