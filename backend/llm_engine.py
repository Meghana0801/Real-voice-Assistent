import os
import openai

openai.api_key = os.getenv("OPENAI_API_KEY")
def get_response(query):

    try:
        response = openai.ChatCompletion.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "user", "content": query}
            ]
        )

        return response["choices"][0]["message"]["content"]

    except:
        return "Sorry, I could not process that request."