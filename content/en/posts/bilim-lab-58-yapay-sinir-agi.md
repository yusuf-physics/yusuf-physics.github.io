---
title: "Bilim Lab 58 · Training a Neural Network: Backpropagation, Gradient Descent and Overfitting"
date: 2026-12-31T00:50:00+03:00
summary: "Train a neural network written from scratch, with no libraries, in your browser. Pick a dataset or place the points yourself, add layers and neurons, and set the activation, initialisation, optimiser, learning rate, L2 and dropout. Watch the decision boundary bend epoch by epoch, see what each neuron learns, and follow the loss, accuracy and layer-by-layer gradients. XOR, spirals, Fisher's iris flowers, overfitting, vanishing gradients and memorising random labels. Optimisation landscapes, Runge's phenomenon, a single neuron and logic gates, backpropagation step by step. Checked by 17 tests."
tags: ["Bilim Lab", "Computer Science", "Artificial intelligence", "Simulation"]
category: "App"
math: true
---

A neural network is nothing more than multiplication, addition and a simple function stacked thousands of times. Yet with the right weights this structure recognises a cat in a photo, translates a sentence and predicts the next word. Nobody chooses those weights by hand: the network measures its error and nudges every weight in the direction that reduces it a little, finding them on its own. This lab shows that process from start to finish. The plane holds points of two or three colours, and the network learns to predict each point's colour. As training proceeds the coloured regions in the background bend, each neuron's small map in the network drawing takes shape, and the loss curve falls. Then you break things: raise the learning rate, deepen the layers, randomise the labels, and see why the network cannot learn or learns the wrong thing.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/58/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · nothing to install</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/58.jpg" alt="Three-armed spiral data: blue, orange and green points wind around each other; the background is split into three colours by the network's prediction, with boundaries following the spiral arms. Below, the network drawing: each neuron appears as a small map, connections blue or orange by sign" loading="lazy"><figcaption>Three-armed spiral: a 2-16-16-12-3 network has learned a boundary separating the arms in a few hundred epochs</figcaption></figure>
</div>

### What's inside

- **Decision map:** the network is queried on a 72 × 72 grid; each region takes the colour of the predicted class, with shading showing how confident the network is. Training points are filled, test points hollow, and misclassified ones carry a red cross. Click a point to see the probability the network gives each class; add or delete class A, B or C points with the mouse to build your own dataset.
- **Network drawing:** every hidden neuron is drawn as an 18 × 18 map. First-layer neurons learn straight lines, later ones increasingly complex shapes. Connection colour shows the sign of the weight and thickness its size. Click a neuron to see what it does on the decision map.
- **Settings:** 12 datasets (two blobs, XOR, ring, two moons, two- and three-armed spirals, checkerboard, three blobs, three rings, Fisher's iris flowers with two different feature pairs, random labels), number of points, noise and test fraction; input features ($x$, $y$, $x^2$, $y^2$, $xy$, $\sin\pi x$, $\sin\pi y$, $r$); architecture up to 6 hidden layers; ReLU, leaky ReLU, tanh, sigmoid and GELU; Xavier, He, small and large initialisation; SGD, momentum, Nesterov, RMSprop and Adam; learning rate, batch size, L2 regularisation and dropout.
- **Charts:** training and test loss (log scale, with the $\ln K$ level of an untrained network and the best test epoch marked), accuracy, gradient size layer by layer, the test-set confusion matrix and the weight distribution per layer. During training the log records 100% training accuracy, the onset of overfitting, vanishing gradients and divergence automatically.
- **Fifteen presets:** a single neuron is enough, XOR without and with a hidden layer, XOR with the right feature, ring, two- and three-armed spirals, checkerboard, iris flowers (easy and hard), overfitting, regularisation, a learning rate that is too large, vanishing gradients, random labels.
- **Six tools:** **optimisation landscape** (race five optimisers on a long valley, Rosenbrock, Himmelblau, a saddle point and Rastrigin, set the condition number and gradient noise, click to choose the starting point); **overfitting** (training and test error against degree and regularisation in polynomial fitting, Runge's phenomenon); **single neuron** (set the weights for logic gates by hand or step through the perceptron rule, and see why XOR is impossible); **backpropagation step by step** (every weight of a 2-2-1 network with its gradient from backpropagation and from a numerical derivative side by side); **activation and depth** (the function and its derivative, and the size of the signal and the gradient layer by layer in a network up to 60 layers deep); a 6-formula **calculator** (parameters and memory, softmax with temperature, the learning-rate limit, convolution output size, training compute, a confidence interval for test accuracy).
- **Reference:** ten historic networks from the 1958 Mark I Perceptron to GPT-3 in 2020, tables of activation functions and optimisers, the per-species means of Fisher's iris data, a glossary, a timeline from 1943 to the 2024 Nobel Prize in Physics, six common misconceptions.
- **Things to watch out for:** data leakage, biased data, overconfidence, distribution shift, memorisation and privacy, small test sets.
- **Eight theory sections**, eight “try it yourself” questions, share codes, undo, and CSV and image downloads.

### Model

**Artificial neuron.** A neuron multiplies its inputs by weights, adds a bias and passes the sum through a non-linear function: $a = \phi(z)$, $z = \sum_i w_i x_i + b$. When layers are stacked, each takes the previous layer's output as its input.

**Output and loss.** For $K$ classes the last layer's outputs are turned into probabilities with softmax, $p_k = e^{z_k}/\sum_j e^{z_j}$. The loss is the negative log of the probability given to the correct class: $L = -\ln p_{\text{correct}}$. An untrained network gives every class $1/K$, so its loss is $\ln K$.

**Backpropagation.** The derivative of the loss with respect to every weight is computed with the chain rule, from the output back to the input. At the output $\delta = p - t$; at each hidden layer the next layer's deltas are carried back through the weights and multiplied by the derivative of the activation, $\delta^{(l)} = \phi'(z^{(l)}) \odot W^{(l+1)\top}\delta^{(l+1)}$. A weight's gradient is the delta of the neuron in front times the output of the neuron behind.

**Gradient descent and optimisers.** At each step the weights move by $\eta$ against the gradient: $w \leftarrow w - \eta\,\partial L/\partial w$. Along a direction of curvature $\lambda$ this converges only if $\eta < 2/\lambda$. Momentum carries part of the previous steps; RMSprop and Adam scale each weight's step by its own gradient history. The gradient is computed on a small batch of the data at each step.

**Regularisation and initialisation.** L2 regularisation adds $\tfrac{\lambda}{2}\lVert W\rVert^2$ to the loss to keep the weights small; dropout switches hidden neurons off at random during training. If the weights are initialised at the Xavier ($\sigma^2 = 1/n$) or He ($\sigma^2 = 2/n$) scale, the signal neither fades nor explodes layer by layer in a deep network.

### Validation

- **Backpropagation:** in a 57-parameter network the gradients from backpropagation agree with central-difference numerical derivatives to a relative difference of at most $2\times10^{-9}$. With sigmoid, GELU, softplus and leaky ReLU and different loss functions the difference is below $10^{-6}$ too.
- **Softmax:** with zero weights and 4 classes the loss is exactly $\ln 4 = 1.386294$.
- **XOR:** the network with a hidden layer reaches 100% accuracy; the one without stays at 50%.
- **Perceptron convergence theorem:** on 200 points with a margin of at least 0.1 the perceptron stops after 16 mistakes; the Novikoff bound is 289.
- **Spiral and iris:** training accuracy on the two-armed spiral is 100%. On the iris flowers, using petal length and width, training accuracy is 96.2% and test accuracy 97.8%.
- **The limit of gradient descent:** on $f = \tfrac12(x^2 + 10y^2)$, $\eta = 0.19$ converges and $0.21$ diverges; the theoretical limit is $2/10 = 0.2$.
- **Momentum:** in a valley with condition number 100, momentum reaches the target in 7.5 times fewer steps than gradient descent; theory predicts a gain of order $\sqrt{\kappa}$.
- **Rosenbrock:** after 8000 steps Adam is $9\times10^{-4}$ from the minimum, plain gradient descent 0.05.
- **Runge's phenomenon:** the degree-10 polynomial through 11 points has a maximum error of 1.916 (the known value); the degree-4 polynomial has 0.345.
- **Memorisation:** the network learns 30 points with coin-flip labels to 100% and stays at chance level on the test set.
- **Initialisation:** in a 30-layer network ReLU with He initialisation preserves the signal (ratio 1.34); with Xavier it fades by $2^{-29/2}$, and with tanh and small initialisation by $(0.01\sqrt{200})^{29}$.
- **L2, universal approximation, dropout, reproducibility:** L2 reduces the weight norm from 15.3 to 2.3; a 20-neuron network learns $\sin \pi x$ with a mean squared error of $2\times10^{-5}$; dropout preserves the expected output (0.997); two training runs with the same seed are identical bit for bit.

All 17 tests can also be run from inside the page. The iris data are Fisher's (1936) data from the UCI Machine Learning Repository.

References: W. S. McCulloch, W. Pitts, *Bull. Math. Biophys.* 5, 115 (1943); R. A. Fisher, *Ann. Eugenics* 7, 179 (1936); H. Robbins, S. Monro, *Ann. Math. Stat.* 22, 400 (1951); F. Rosenblatt, *Psychol. Rev.* 65, 386 (1958); A. B. Novikoff, *Proc. Symp. Math. Theory of Automata* 12, 615 (1962); B. T. Polyak, *USSR Comput. Math. Math. Phys.* 4, 1 (1964); M. Minsky, S. Papert, *Perceptrons* (1969); D. E. Rumelhart, G. E. Hinton, R. J. Williams, *Nature* 323, 533 (1986); G. Cybenko, *Math. Control Signals Syst.* 2, 303 (1989); X. Glorot, Y. Bengio, *AISTATS* (2010); K. He et al., *ICCV* (2015); D. P. Kingma, J. Ba, *arXiv:1412.6980* (2014); N. Srivastava et al., *JMLR* 15, 1929 (2014); C. Zhang et al., *ICLR* (2017); I. Goodfellow, Y. Bengio, A. Courville, *Deep Learning* (2016).

### Simplifications

The networks are small (a few thousand parameters at most) and the input is only two-dimensional; real networks work with millions or billions of parameters on high-dimensional data such as images and text. There are only fully connected layers; no convolution, attention or batch normalisation. The arithmetic runs on a single thread with 64-bit numbers. The numbers in the presets depend on the seed; training from another start may end slightly differently. The optimisation-landscape surfaces have two parameters; a real network's loss surface has very many dimensions.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
