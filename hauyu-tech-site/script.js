// 昊宇辰科技网站 - JavaScript交互功能

// 页面加载完成后执行初始化
document.addEventListener('DOMContentLoaded', function() {
  initNavbar();
  initHeroScroll();
  initFormHandling();
});

// 导航栏功能
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  // 滚动时添加阴影效果
  window.addEventListener('scroll', function() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // 移动端汉堡菜单切换
  hamburger.addEventListener('click', function() {
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
  });

  // 点击链接后关闭菜单（移动端）
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', function() {
      if (window.innerWidth <= 768) {
        navLinks.classList.remove('active');
      }
    });
  });

  // smooth scroll 锚点链接
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const offset = 70; // 导航栏高度
        const targetPosition = target.offsetTop - offset;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

// Hero Section 动画效果
function initHeroScroll() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, observerOptions);

  // 对卡片元素应用入场动画
  document.querySelectorAll('.product-card, .article-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'all 0.6s ease';
    observer.observe(card);
  });
}

// 表单处理
function initFormHandling() {
  const forms = document.forms;
  
  for (let form of forms) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      // 收集表单数据
      const formData = new FormData(form);
      const data = Object.fromEntries(formData);
      
      // 显示成功消息
      const submitButton = form.querySelector('button[type="submit"]');
      const originalText = submitButton.textContent;
      submitButton.textContent = '发送中...';
      submitButton.disabled = true;
      
      // 模拟提交过程（实际项目中应替换为真实API调用）
      setTimeout(() => {
        alert('感谢您的咨询！我们会尽快与您联系。');
        
        // 重置表单
        form.reset();
        submitButton.textContent = originalText;
        submitButton.disabled = false;
      }, 1500);
    });
  }
}

// 产品/文章卡片悬停效果增强
document.addEventListener('mouseover', function(e) {
  if (e.target.closest('.product-card')) {
    const card = e.target.closest('.product-card');
    card.style.transform = 'translateY(-10px) scale(1.02)';
  }
});

document.addEventListener('mouseout', function(e) {
  if (e.target.closest('.product-card') || e.target.closest('.article-card')) {
    const card = e.target.closest('.product-card') || e.target.closest('.article-card');
    card.style.transform = '';
  }
});

// 移动端汉堡菜单视觉反馈
if (window.innerWidth <= 768) {
  window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
      document.querySelector('.nav-links').classList.remove('active');
    }
  });
}
