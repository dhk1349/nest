import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const SEED_DATA = [
  {
    name: "Math",
    description: "Mathematical foundations for ML/DL",
    children: [
      {
        name: "Linear Algebra",
        children: [
          { name: "Vectors and Matrices" },
          { name: "Eigenvalues & Eigenvectors" },
          { name: "SVD & Matrix Decomposition" },
          { name: "Matrix Calculus" },
          { name: "Norms & Inner Products" },
        ],
      },
      {
        name: "Probability & Statistics",
        children: [
          { name: "Probability Distributions" },
          { name: "Bayes' Theorem" },
          { name: "Maximum Likelihood Estimation" },
          { name: "Hypothesis Testing" },
          { name: "Information Theory" },
          { name: "Markov Chains" },
        ],
      },
      {
        name: "Calculus & Optimization",
        children: [
          { name: "Gradient Descent Variants" },
          { name: "Convex Optimization" },
          { name: "Lagrange Multipliers" },
          { name: "Backpropagation Math" },
          { name: "Second-Order Methods" },
        ],
      },
    ],
  },
  {
    name: "ML Fundamentals",
    description: "Classical machine learning concepts",
    children: [
      {
        name: "Classical ML",
        children: [
          { name: "Linear & Logistic Regression" },
          { name: "Decision Trees & Random Forests" },
          { name: "SVMs & Kernel Methods" },
          { name: "K-Means & Clustering" },
          { name: "PCA & Dimensionality Reduction" },
          { name: "Ensemble Methods" },
        ],
      },
      {
        name: "Feature Engineering",
        children: [
          { name: "Feature Selection" },
          { name: "Normalization & Scaling" },
          { name: "Encoding Categorical Variables" },
          { name: "Handling Missing Data" },
        ],
      },
      {
        name: "Evaluation & Metrics",
        children: [
          { name: "Classification Metrics" },
          { name: "Regression Metrics" },
          { name: "Cross-Validation" },
          { name: "Bias-Variance Tradeoff" },
          { name: "ROC & AUC" },
        ],
      },
    ],
  },
  {
    name: "Deep Learning",
    description: "Neural network architectures and training",
    children: [
      {
        name: "CNNs",
        children: [
          { name: "Convolution Operations" },
          { name: "Pooling & Stride" },
          { name: "ResNet & Skip Connections" },
          { name: "Object Detection (YOLO, Faster R-CNN)" },
          { name: "Image Segmentation" },
        ],
      },
      {
        name: "RNNs & Transformers",
        children: [
          { name: "LSTM & GRU" },
          { name: "Attention Mechanism" },
          { name: "Self-Attention & Multi-Head" },
          { name: "Positional Encoding" },
          { name: "Encoder-Decoder Architecture" },
        ],
      },
      {
        name: "Training Techniques",
        children: [
          { name: "Batch Normalization" },
          { name: "Dropout & Regularization" },
          { name: "Learning Rate Scheduling" },
          { name: "Data Augmentation" },
          { name: "Mixed Precision Training" },
          { name: "Distributed Training" },
        ],
      },
    ],
  },
  {
    name: "Recent DL",
    description: "Modern deep learning topics and research",
    children: [
      {
        name: "Large Language Models",
        children: [
          { name: "GPT Architecture" },
          { name: "Tokenization (BPE, SentencePiece)" },
          { name: "RLHF & Alignment" },
          { name: "Prompt Engineering" },
          { name: "Fine-Tuning (LoRA, QLoRA)" },
        ],
      },
      {
        name: "Diffusion Models",
        children: [
          { name: "DDPM & Score Matching" },
          { name: "Latent Diffusion (Stable Diffusion)" },
          { name: "Classifier-Free Guidance" },
          { name: "ControlNet & Conditioning" },
        ],
      },
      {
        name: "Vision-Language Models",
        children: [
          { name: "CLIP & Contrastive Learning" },
          { name: "Visual Transformers (ViT)" },
          { name: "Multimodal Architectures" },
        ],
      },
      {
        name: "RAG & Retrieval",
        children: [
          { name: "Embedding Models" },
          { name: "Vector Databases" },
          { name: "Chunking Strategies" },
          { name: "Retrieval-Augmented Generation" },
        ],
      },
      {
        name: "Inference Optimization",
        children: [
          { name: "Quantization (INT8, INT4)" },
          { name: "KV Cache & Attention Optimization" },
          { name: "Speculative Decoding" },
          { name: "Model Pruning & Distillation" },
          { name: "Serving Frameworks (vLLM, TensorRT)" },
        ],
      },
    ],
  },
  {
    name: "Custom Topics",
    description: "Your own custom study topics",
    children: [],
  },
];

async function createTopicTree(
  topics: typeof SEED_DATA,
  parentId: string | null = null
) {
  for (let i = 0; i < topics.length; i++) {
    const t = topics[i];
    const topic = await prisma.topic.create({
      data: {
        name: t.name,
        description: "description" in t ? (t as { description: string }).description : null,
        parentId,
        sortOrder: i,
      },
    });
    if ("children" in t && t.children.length > 0) {
      await createTopicTree(t.children as typeof SEED_DATA, topic.id);
    }
  }
}

export async function POST() {
  // Check if already seeded
  const count = await prisma.topic.count();
  if (count > 0) {
    return NextResponse.json(
      { message: "Topics already seeded", count },
      { status: 200 }
    );
  }

  await createTopicTree(SEED_DATA);
  const totalCount = await prisma.topic.count();

  return NextResponse.json(
    { message: "Topics seeded successfully", count: totalCount },
    { status: 201 }
  );
}
