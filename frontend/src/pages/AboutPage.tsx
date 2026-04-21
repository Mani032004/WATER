import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Database, Shield, Code, Droplets, BarChart3 } from 'lucide-react';

const techStack = [
  { icon: Code, name: 'React + TypeScript', desc: 'Modern frontend with type safety and component architecture.' },
  { icon: Brain, name: 'Random Forest + XGBoost', desc: 'Ensemble ML models for accurate water potability prediction.' },
  { icon: Shield, name: 'SHAP & LIME', desc: 'Explainable AI for transparent model decision interpretation.' },
  { icon: Database, name: 'WHO/BIS Standards', desc: 'Water quality compared against international safety standards.' },
  { icon: BarChart3, name: 'Recharts', desc: 'Interactive data visualization with radar, bar, and distribution charts.' },
  { icon: Droplets, name: 'Water Quality Index', desc: 'Composite WQI scoring based on 9 physicochemical parameters.' },
];

export default function AboutPage() {
  return (
    <div className="page-container">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="section-heading text-5xl mb-4">About <span className="gradient-text">AquaPureAI</span></h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">AquaPureAI is an AI-powered water quality analysis platform that uses machine learning to predict water potability, assess health risks, and provide explainable insights for safer drinking water.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-8 mb-12">
          <h2 className="font-display text-2xl font-bold text-foreground mb-6">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[{ step: '01', title: 'Input Parameters', desc: 'Enter 9 physicochemical water quality parameters or upload a CSV dataset.' }, { step: '02', title: 'AI Analysis', desc: 'ML ensemble model analyzes parameters against trained patterns from thousands of water samples.' }, { step: '03', title: 'Actionable Results', desc: 'Get safety prediction, WQI, health risk score, disease risk assessment, and XAI explanations.' }].map((item, i) => (
              <motion.div key={item.step} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="text-center">
                <div className="text-4xl font-display font-bold gradient-text mb-3">{item.step}</div>
                <h3 className="font-display font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6 text-center">Technology Stack</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {techStack.map((tech, i) => (
            <motion.div key={tech.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="glass-card-hover p-5">
              <tech.icon className="h-6 w-6 text-primary mb-3" />
              <h3 className="font-display font-semibold text-foreground mb-1">{tech.name}</h3>
              <p className="text-sm text-muted-foreground">{tech.desc}</p>
            </motion.div>
          ))}
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass-card p-8">
          <h2 className="font-display text-2xl font-bold text-foreground mb-6">Water Quality Parameters</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[{ param: 'pH', range: '6.5 – 8.5', desc: 'Measures acidity or alkalinity' }, { param: 'Hardness', range: '≤ 300 mg/L', desc: 'Calcium & magnesium concentration' }, { param: 'TDS', range: '≤ 500 mg/L', desc: 'Total dissolved solids' }, { param: 'Chloramines', range: '≤ 4 mg/L', desc: 'Disinfectant chemical level' }, { param: 'Sulfate', range: '≤ 250 mg/L', desc: 'Natural mineral content' }, { param: 'Conductivity', range: '≤ 400 μS/cm', desc: 'Ability to conduct electricity' }, { param: 'Organic Carbon', range: '≤ 2 mg/L', desc: 'Organic matter content' }, { param: 'Trihalomethanes', range: '≤ 80 μg/L', desc: 'Disinfection byproducts' }, { param: 'Turbidity', range: '≤ 4 NTU', desc: 'Cloudiness of water' }].map(p => (
              <div key={p.param} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />
                <div><div className="font-medium text-foreground text-sm">{p.param} <span className="text-muted-foreground font-normal">({p.range})</span></div><div className="text-xs text-muted-foreground">{p.desc}</div></div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
