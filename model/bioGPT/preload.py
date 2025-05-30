from transformers import AutoTokenizer, AutoModel

model_name = "microsoft/biogpt"

AutoTokenizer.from_pretrained(model_name)
AutoModel.from_pretrained(model_name)
