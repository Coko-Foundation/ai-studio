# convert_pdf_to_docx.py

from pdf2docx import Converter
import sys

if __name__ == "__main__":
    # Check if the correct number of arguments are provided
    if len(sys.argv)!= 3:
        print("Usage: python convert_pdf_to_docx.py <input_pdf_path> <output_docx_path>")
        sys.exit(1)

    input_pdf_path = sys.argv[1]
    output_docx_path = sys.argv[2]

    # Create a Converter object
    cv = Converter(input_pdf_path)

    # Convert the PDF to DOCX
    cv.convert(output_docx_path, start=0, end=None)

    # Close the Converter object
    cv.close()

    print(f"Conversion completed. Output saved to {output_docx_path}")
