import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Droplets, Shield, Activity, Brain, BarChart3, Zap, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const features = [
  { icon: Droplets, title: 'Water Analysis', description: 'Analyze 9 key physicochemical parameters of your water sample.' },
  { icon: Shield, title: 'Safety Prediction', description: 'AI-powered potability prediction using ensemble ML models.' },
  { icon: Activity, title: 'Health Risk Score', description: 'Comprehensive health risk assessment and WQI calculation.' },
  { icon: Brain, title: 'Explainable AI', description: 'SHAP & LIME interpretations for transparent decision-making.' },
  { icon: BarChart3, title: 'Visual Analytics', description: 'Interactive charts, radar plots, and parameter comparisons.' },
  { icon: Zap, title: 'Disease Risk', description: 'Predict waterborne disease risks with prevention plans.' },
];

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  return (
    <div className="page-container">
      {isAuthenticated && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto mb-6">
          <div className="glass-card px-6 py-4 inline-flex items-center gap-2"><span className="text-primary">👋</span><span className="text-foreground font-medium">Welcome, {user?.name}</span></div>
        </motion.div>
      )}
      <section className="max-w-7xl mx-auto text-center py-16 sm:py-24">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 glass-card px-4 py-2 mb-8"><div className="w-2 h-2 rounded-full bg-primary animate-pulse" /><span className="text-sm text-muted-foreground">AI-Powered Water Quality Intelligence</span></div>
          <h1 className="section-heading text-5xl sm:text-6xl lg:text-7xl mb-6 leading-tight"><span className="gradient-text">AquaPure</span><span className="text-foreground">AI</span></h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">Advanced machine learning system for water potability prediction, health risk assessment, and explainable AI-driven analysis.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/analyze" className="glow-button text-lg !px-8 !py-4 flex items-center justify-center gap-2 group">Start Analysis<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></Link>
            <Link to="/about" className="glow-button-outline text-lg !px-8 !py-4">Learn More</Link>
          </div>
        </motion.div>
      </section>
      <section className="max-w-7xl mx-auto py-16">
        <motion.h2 initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="section-heading text-center mb-12">Powerful <span className="gradient-text">Features</span></motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div key={feature.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card-hover p-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4"><feature.icon className="h-6 w-6 text-primary" /></div>
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>
      <section className="max-w-7xl mx-auto py-16">
        <div className="glass-card p-8 sm:p-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[{ value: '9', label: 'Parameters Analyzed' }, { value: '98%', label: 'Model Accuracy' }, { value: '4', label: 'Disease Predictions' }, { value: '2', label: 'ML Models' }].map((stat, i) => (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <div className="text-3xl sm:text-4xl font-display font-bold gradient-text mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
