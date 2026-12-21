const portfolioSection = document.querySelector('.portfolio');

if (portfolioSection) {
  if (!('IntersectionObserver' in window)) {
    portfolioSection.classList.add('is-visible');
  } else {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.18 },
    );

    observer.observe(portfolioSection);
  }
}
