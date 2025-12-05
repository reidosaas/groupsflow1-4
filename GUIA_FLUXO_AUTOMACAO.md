# 🔄 Guia: Fluxo de Automação Visual

## 🎯 O que é?

Um editor visual de arrastar e soltar para criar automações de envio de mensagens para grupos do WhatsApp!

## 📦 Componentes Disponíveis

| Componente | Ícone | Descrição |
|------------|-------|-----------|
| **Início** | 🚀 | Marca o início do fluxo |
| **Selecionar Grupos** | 👥 | Escolhe quais grupos receberão |
| **Enviar Mensagem** | 💬 | Envia mensagem de texto |
| **Enviar Imagem** | 🖼️ | Envia imagem |
| **Mencionar Todos** | 📢 | Adiciona menção a todos |
| **Aguardar** | ⏰ | Pausa entre ações |
| **Agendar** | 📅 | Agenda para data/hora |
| **Condição** | 🔀 | Cria ramificações |
| **Fim** | 🏁 | Marca o fim do fluxo |

## 🎨 Como Usar

### 1. Acessar
```
Dashboard → 🔄 Fluxo de Automação
```

### 2. Adicionar Componentes

**Opção 1: Sidebar**
- Clique nos componentes da esquerda
- Eles aparecem no canvas

**Opção 2: Menu de Contexto**
- Clique com botão direito no canvas
- Escolha o componente

### 3. Conectar Blocos

1. Clique no ponto de conexão (círculo) de um bloco
2. Arraste até outro bloco
3. Solte para criar a conexão

### 4. Mover Blocos

- Clique e arraste os blocos
- Organize como preferir

### 5. Salvar Fluxo

- Clique em **💾 Salvar**
- O fluxo fica salvo no navegador

### 6. Carregar Fluxo

- Clique em **📂 Carregar**
- Restaura o último fluxo salvo

## 📋 Exemplos de Fluxos

### Exemplo 1: Envio Simples

```
🚀 Início
  ↓
👥 Selecionar Grupos
  ↓
💬 Enviar Mensagem
  ↓
🏁 Fim
```

### Exemplo 2: Com Menção

```
🚀 Início
  ↓
👥 Selecionar Grupos
  ↓
📢 Mencionar Todos
  ↓
💬 Enviar Mensagem
  ↓
🏁 Fim
```

### Exemplo 3: Sequência de Mensagens

```
🚀 Início
  ↓
👥 Selecionar Grupos
  ↓
💬 Mensagem 1
  ↓
⏰ Aguardar 5 segundos
  ↓
💬 Mensagem 2
  ↓
⏰ Aguardar 5 segundos
  ↓
🖼️ Enviar Imagem
  ↓
🏁 Fim
```

### Exemplo 4: Agendamento

```
🚀 Início
  ↓
👥 Selecionar Grupos
  ↓
📅 Agendar para 10:00
  ↓
📢 Mencionar Todos
  ↓
💬 Enviar Mensagem
  ↓
🏁 Fim
```

### Exemplo 5: Com Condição

```
🚀 Início
  ↓
👥 Selecionar Grupos
  ↓
🔀 Condição: Horário?
  ├─ Manhã → 💬 "Bom dia!"
  └─ Tarde → 💬 "Boa tarde!"
  ↓
🏁 Fim
```

## 🎮 Controles

### Zoom
- **+** : Aumentar zoom
- **-** : Diminuir zoom
- **⊡** : Ajustar à tela

### Navegação
- **Arraste o canvas**: Move a visualização
- **Scroll**: Zoom in/out
- **Minimap**: Navegação rápida

## 💾 Salvar e Carregar

### Salvar
```
1. Crie seu fluxo
2. Clique em [💾 Salvar]
3. Fluxo salvo no localStorage
```

### Carregar
```
1. Clique em [📂 Carregar]
2. Último fluxo é restaurado
```

### Limpar
```
1. Clique em [🗑️ Limpar]
2. Confirme
3. Canvas volta ao estado inicial
```

## ▶️ Executar Fluxo

**Em desenvolvimento:**
- Clique em [▶️ Executar]
- O fluxo será processado
- Ações serão executadas em sequência

## 🎨 Personalização

### Cores dos Blocos

- **Início** (🚀): Gradiente roxo
- **Fim** (🏁): Gradiente rosa
- **Outros**: Branco com borda roxa

### Conexões

- **Normal**: Linha roxa animada
- **Selecionada**: Linha verde mais grossa

## 🔧 Funcionalidades Avançadas

### Múltiplas Conexões

Um bloco pode ter:
- Múltiplas entradas
- Múltiplas saídas

### Ramificações

Use o bloco **🔀 Condição** para criar:
- If/Else
- Switch/Case
- Múltiplos caminhos

### Loops

Conecte um bloco de volta para criar:
- Repetições
- Loops condicionais

## 📱 Responsivo

- **Desktop**: Sidebar lateral
- **Mobile**: Sidebar horizontal no topo

## 🐛 Troubleshooting

### Não consigo conectar blocos

**Solução:**
- Clique no círculo de saída (direita)
- Arraste até o círculo de entrada (esquerda)

### Fluxo não salva

**Solução:**
- Verifique se o localStorage está habilitado
- Limpe o cache do navegador

### Blocos desaparecem

**Solução:**
- Use o minimap para encontrar
- Clique em **⊡** para ajustar à tela

## 🎓 Dicas

1. **Organize bem**: Use espaço entre blocos
2. **Nomeie claramente**: Edite os labels
3. **Teste pequeno**: Comece com fluxos simples
4. **Salve frequentemente**: Use [💾 Salvar]
5. **Use o minimap**: Para navegação rápida

## 🚀 Próximas Funcionalidades

- [ ] Editar propriedades dos blocos
- [ ] Validação de fluxo
- [ ] Execução real
- [ ] Templates prontos
- [ ] Exportar/Importar JSON
- [ ] Histórico de versões
- [ ] Colaboração em tempo real

## 📚 Recursos

- **React Flow**: https://reactflow.dev
- **Documentação**: Este arquivo
- **Exemplos**: Veja os exemplos acima

---

**Divirta-se criando automações! 🎉**
