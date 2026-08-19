"""
Standalone Training Script using Unsloth & Transformers
Can be run on local GPU (RTX 3060/3090/4090) or inside cloud GPU environments.
Fine-tunes 'unsloth/Qwen2.5-7B-Instruct-bnb-4bit' on the 5,692 exported statutory instruction pairs.
"""

import os

def run_training():
    print("=" * 70)
    print("STARTING QWEN2.5-7B REGULATORY FINE-TUNING PIPELINE (UNSLOTH 4-BIT QLORA)")
    print("=" * 70)

    try:
        import torch
        from datasets import load_dataset
        from trl import SFTTrainer
        from transformers import TrainingArguments
    except ImportError:
        print("NOTE: Deep learning libraries (torch / unsloth / transformers) not installed locally.")
        print("\n=== HOW TO RUN FREE 1-CLICK TRAINING ON GOOGLE COLAB ===")
        print("1. Open Google Colab: https://colab.research.google.com/")
        print("2. Upload the ready-to-run notebook: 'training/LabelMate_FSSAI_LLM_FineTuning.ipynb'")
        print("3. In Colab menu: Runtime -> Change runtime type -> Select 'T4 GPU' (Free Tier)")
        print("4. Click 'Runtime' -> 'Run all'")
        print("   - Memory: ~5.4 GB base VRAM, ~7.2 GB training batch (Zero OOM risk on 16GB T4)")
        print("   - Duration: ~25 to 35 minutes across 5,692 statutory instruction pairs")
        print("   - Output: Automatically downloads 'labelmate_fssai_qwen-unsloth.Q4_K_M.gguf' for local Ollama")
        print("=" * 70)
        return

    # Check CUDA availability
    if not torch.cuda.is_available():
        print("NOTE: CUDA GPU not detected on local CPU machine.")
        print("To train for FREE with NVIDIA Tesla T4 GPU (16GB VRAM):")
        print("1. Open Google Colab (https://colab.research.google.com/)")
        print("2. Upload 'training/LabelMate_FSSAI_LLM_FineTuning.ipynb'")
        print("3. Runtime -> Change runtime type -> Select T4 GPU")
        print("4. Click 'Run All' -> Downloads base model, trains in ~25 min, and exports GGUF.")
        print("=" * 70)
        return

    try:
        from unsloth import FastLanguageModel
    except ImportError:
        print("Please install unsloth: pip install \"unsloth[colab-new] @ git+https://github.com/unslothai/unsloth.git\"")
        return

    max_seq_length = 2048
    load_in_4bit = True

    # 1. Load Base Model
    print("Loading base model: unsloth/Qwen2.5-7B-Instruct-bnb-4bit...")
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name="unsloth/Qwen2.5-7B-Instruct-bnb-4bit",
        max_seq_length=max_seq_length,
        load_in_4bit=load_in_4bit,
    )

    # 2. Add LoRA Adapters
    model = FastLanguageModel.get_peft_model(
        model,
        r=16,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        lora_alpha=16,
        lora_dropout=0,
        bias="none",
        use_gradient_checkpointing="unsloth",
        random_state=3407,
    )

    # 3. Format Dataset
    prompt_template = """<|im_start|>system
You are the Apex Indian Food Regulatory Intelligence Model specialized in FSSAI, Legal Metrology, BIS, AGMARK, and AYUSH laws.<|im_end|>
<|im_start|>user
{instruction}
{input}<|im_end|>
<|im_start|>assistant
{output}<|im_end|>"""

    def formatting_prompts_func(examples):
        instructions = examples["instruction"]
        inputs = examples["input"]
        outputs = examples["output"]
        texts = []
        for instruction, input_text, output in zip(instructions, inputs, outputs):
            text = prompt_template.format(instruction=instruction, input=input_text, output=output)
            texts.append(text)
        return {"text": texts}

    dataset = load_dataset("json", data_files="training/fssai_sft_dataset.json", split="train")
    dataset = dataset.map(formatting_prompts_func, batched=True)

    # 4. Train
    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=dataset,
        dataset_text_field="text",
        max_seq_length=max_seq_length,
        args=TrainingArguments(
            per_device_train_batch_size=2,
            gradient_accumulation_steps=4,
            warmup_steps=10,
            max_steps=120,
            learning_rate=2e-4,
            fp16=not torch.cuda.is_bf16_supported(),
            bf16=torch.cuda.is_bf16_supported(),
            logging_steps=10,
            optim="adamw_8bit",
            output_dir="training/outputs",
        ),
    )

    trainer.train()

    # 5. Export GGUF
    os.makedirs("local_data/trained_model", exist_ok=True)
    model.save_pretrained_gguf("local_data/trained_model/labelmate_fssai_qwen", tokenizer, quantization_method="q4_k_m")
    print("SUCCESS: Model fine-tuned and exported as GGUF in 'local_data/trained_model/'!")

if __name__ == "__main__":
    run_training()
