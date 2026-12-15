export function spawnBurst(particles, x, y, color, count = 12) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
    const speed = 26 + Math.random() * 62;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: 0.42 + Math.random() * 0.38,
      size: 1.5 + Math.random() * 2,
      color,
    });
  }
}

export function updateParticles(particles, delta) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const particle = particles[i];
    particle.age += delta;
    if (particle.age >= particle.life) {
      particles.splice(i, 1);
      continue;
    }
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vx *= 0.96;
    particle.vy *= 0.96;
  }
}

export function drawParticles(context, particles) {
  context.save();
  context.globalCompositeOperation = "screen";
  for (const particle of particles) {
    context.globalAlpha = 1 - particle.age / particle.life;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 9;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}
