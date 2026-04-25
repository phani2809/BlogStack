import ReactQuill from "react-quill";

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "blockquote"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "image"],
    ["clean"],
  ],
};

const RichTextEditor = ({ value, onChange }) => (
  <div className="rich-editor">
    <ReactQuill theme="snow" value={value} onChange={onChange} modules={modules} />
  </div>
);

export default RichTextEditor;
