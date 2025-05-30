from transformers import AutoTokenizer, AutoModel

# TODO: name of model that must be preloaded
model_name = ""

AutoTokenizer.from_pretrained(model_name)
AutoModel.from_pretrained(model_name)
