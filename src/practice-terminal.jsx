import React, { useState } from 'react';
import { Terminal } from 'lucide-react';
import './practice-terminal.css';

const responses = {
  help: ['Available practice commands:', '  aws s3 ls              List sample S3 buckets', '  az account show        Show a sample Azure account', '  gcloud projects list   List sample Google Cloud projects', '  kubectl get pods       List sample Kubernetes pods', '  clear                  Clear this terminal'],
  'aws s3 ls': ['2026-11-30  cloudcraft-learning-assets', '2026-11-30  cloudcraft-lab-submissions'],
  'az account show': ['{', '  "name": "Cloudcraft sandbox subscription",', '  "state": "Enabled",', '  "tenantId": "sandbox-tenant"', '}'],
  'gcloud projects list': ['PROJECT_ID                 NAME', 'cloudcraft-sandbox         Cloudcraft Sandbox', 'cloudcraft-learning        Learning Playground'],
  'kubectl get pods': ['NAME                            READY   STATUS    AGE', 'lesson-api-7b4d5d8d76-6m2kl       1/1     Running   12m', 'web-client-695f584c76-nnk4j       1/1     Running   12m']
};

export default function PracticeTerminal() {
  const [history, setHistory] = useState([['info', 'Cloudcraft practice terminal · simulated environment'], ['info', 'Type help to see safe practice commands.']]);
  const [command, setCommand] = useState('');
  const execute = event => {
    event.preventDefault();
    const value = command.trim();
    if (!value) return;
    if (value === 'clear') { setHistory([]); setCommand(''); return; }
    const output = responses[value] || [`command not found: ${value}`, 'Try help for available practice commands.'];
    setHistory(current => [...current, ['command', `$ ${value}`], ['output', output.join('\n')]]);
    setCommand('');
  };
  return <section className="practice-terminal"><div className="terminal-title"><div><Terminal size={16}/>Practice terminal</div><span>SIMULATED · NO CLOUD CREDENTIALS REQUIRED</span></div><div className="terminal-body">{history.map(([type, line], index) => <pre className={type} key={`${index}-${line}`}>{line}</pre>)}<form onSubmit={execute}><span>$</span><input value={command} onChange={event => setCommand(event.target.value)} autoComplete="off" autoFocus aria-label="Terminal command"/></form></div></section>;
}
